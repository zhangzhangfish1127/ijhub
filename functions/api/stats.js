// functions/api/stats.js
// 在线人数统计 —— 当前在线（5 分钟内有心跳）与今日访问（北京时间自然日去重）
//
//   POST /api/stats?action=ping   访客打卡，写入后返回最新计数
//   GET  /api/stats               只读取计数，不记录
//
// 访客识别：按「IP（IPv6 归并到 /64）+ User-Agent」组合识别，
// 经 SHA-256 加盐哈希后作为 visitor 键入库，不保存原始 IP / UA；
// 同一设备开无痕、换浏览器标签仍是同一访客；同一出口 IP 下不同设备 / 浏览器可区分。
// 仅当请求里完全拿不到 IP（本地调试）时，才退回前端传来的随机 visitor。
//
// 依赖 Cloudflare D1 绑定：变量名 DB（Pages 项目 → 设置 → 绑定 → D1 数据库）
// 表结构由函数首次调用时自动创建，无需手动执行 SQL。
const VISITOR_SALT = 'ijhub-stats-ipua-v1';

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(function (b) {
    return b.toString(16).padStart(2, '0');
  }).join('');
}

function clientIp(request) {
  const cf = request.headers.get('CF-Connecting-IP');
  if (cf && cf.trim()) return cf.trim();
  const xff = request.headers.get('X-Forwarded-For');
  if (xff && xff.trim()) return xff.split(',')[0].trim();
  const real = request.headers.get('X-Real-IP');
  if (real && real.trim()) return real.trim();
  return '';
}

/* IPv6 地址常在同一设备的前缀内轮换，归并到 /64；IPv4 保持完整地址 */
function normalizeIp(ip) {
  let s = ip.trim().toLowerCase();
  if (s.charAt(0) === '[' && s.charAt(s.length - 1) === ']') s = s.slice(1, -1);
  if (s.indexOf(':') === -1) return s;
  /* IPv4-mapped IPv6（如 ::ffff:203.0.113.5）按 IPv4 处理 */
  const mapped = s.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped) return mapped[1];
  const zone = s.indexOf('%');
  if (zone !== -1) s = s.slice(0, zone);
  const halves = s.split('::');
  let groups = [];
  if (halves.length === 2) {
    const head = halves[0] ? halves[0].split(':') : [];
    const tail = halves[1] ? halves[1].split(':') : [];
    const fill = 8 - head.length - tail.length;
    if (fill < 0) return s;
    groups = head.concat(new Array(fill).fill('0'), tail);
  } else {
    groups = s.split(':');
  }
  if (groups.length !== 8) return s;
  return groups.slice(0, 4).map(function (g) { return g.replace(/^0+(?=.)/, '') || '0'; }).join(':') + '::/64';
}

async function visitorKey(request, fallback) {
  const ip = clientIp(request);
  if (ip) {
    const ua = (request.headers.get('User-Agent') || '').trim().slice(0, 256);
    return 'iu:' + (await sha256Hex(VISITOR_SALT + '|' + normalizeIp(ip) + '|' + ua)).slice(0, 40);
  }
  return fallback ? 'v:' + fallback : '';
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
  const json = (obj, status) => new Response(JSON.stringify(obj), { status: status || 200, headers });

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  if (!env.DB) return json({ error: 'stats 未配置：缺少 D1 绑定 DB' }, 503);

  const ONLINE_WINDOW = 5 * 60 * 1000;   // 5 分钟内有过心跳算「当前在线」
  const CN_OFFSET = 8 * 3600 * 1000;     // 北京时间（UTC+8）
  const now = Date.now();
  const day = new Date(now + CN_OFFSET).toISOString().slice(0, 10);

  // 打卡：POST /api/stats?action=ping
  let visitor = '';
  if (url.searchParams.get('action') === 'ping' && request.method === 'POST') {
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const fallback = String((body && body.visitor) || '').slice(0, 60).replace(/[^a-zA-Z0-9_-]/g, '');
    visitor = await visitorKey(request, fallback);
    if (!visitor) return json({ error: '无法识别访客' }, 400);
  }

  async function ensureSchema() {
    await env.DB.prepare(
      'CREATE TABLE IF NOT EXISTS visits (' +
      '  day TEXT NOT NULL,' +
      '  visitor TEXT NOT NULL,' +
      '  last_seen INTEGER NOT NULL,' +
      '  PRIMARY KEY (day, visitor)' +
      ')'
    ).run();
    /* 每日访客登记表：按当天首次出现顺序给「你是今日第 X 人」编号 */
    await env.DB.prepare(
      'CREATE TABLE IF NOT EXISTS day_visitors (' +
      '  day TEXT NOT NULL,' +
      '  visitor TEXT NOT NULL,' +
      '  first_seen INTEGER NOT NULL,' +
      '  PRIMARY KEY (day, visitor)' +
      ')'
    ).run();
    await env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_day_visitors_day_first ON day_visitors(day, first_seen)').run();
    /* 首次建表时把 visits 里当天已有的访客补登记 */
    const seededDay = await env.DB.prepare('SELECT COUNT(*) AS c FROM day_visitors').first();
    if (!seededDay || !seededDay.c) {
      await env.DB.prepare(
        'INSERT OR IGNORE INTO day_visitors (day, visitor, first_seen) ' +
        'SELECT day, visitor, last_seen FROM visits'
      ).run();
    }
  }

  async function query() {
    let todayYou = null;
    if (visitor) {
      // 30 秒内重复打卡不重复写，省写入次数
      await env.DB.prepare(
        'INSERT INTO visits (day, visitor, last_seen) VALUES (?1, ?2, ?3) ' +
        'ON CONFLICT(day, visitor) DO UPDATE SET last_seen = excluded.last_seen ' +
        'WHERE excluded.last_seen - visits.last_seen > 30000'
      ).bind(day, visitor, now).run();
      // 登记今日访客（只记当天首次出现时间），算出「你是今日第 X 人」
      await env.DB.prepare('INSERT OR IGNORE INTO day_visitors (day, visitor, first_seen) VALUES (?1, ?2, ?3)')
        .bind(day, visitor, now).run();
      const mineDay = await env.DB.prepare('SELECT first_seen FROM day_visitors WHERE day = ?1 AND visitor = ?2')
        .bind(day, visitor).first();
      const dayFirst = mineDay ? mineDay.first_seen : now;
      const dayRank = await env.DB.prepare(
        'SELECT COUNT(*) AS c FROM day_visitors WHERE day = ?1 AND (first_seen < ?2 OR (first_seen = ?2 AND visitor <= ?3))'
      ).bind(day, dayFirst, visitor).first();
      todayYou = (dayRank && dayRank.c) || 0;
      // 约 2% 概率顺手清掉 30 天前的旧记录
      if (Math.random() < 0.02) {
        const cutoff = new Date(now + CN_OFFSET - 30 * 86400000).toISOString().slice(0, 10);
        await env.DB.prepare('DELETE FROM visits WHERE day < ?1').bind(cutoff).run();
        await env.DB.prepare('DELETE FROM day_visitors WHERE day < ?1').bind(cutoff).run();
      }
    }
    const online = await env.DB.prepare('SELECT COUNT(DISTINCT visitor) AS c FROM visits WHERE last_seen >= ?1')
      .bind(now - ONLINE_WINDOW).first();
    const today = await env.DB.prepare('SELECT COUNT(*) AS c FROM visits WHERE day = ?1')
      .bind(day).first();
    const out = {
      online: (online && online.c) || 0,
      today: (today && today.c) || 0,
      day: day,
    };
    if (todayYou !== null) out.todayYou = todayYou;
    return out;
  }

  try {
    let data;
    try {
      data = await query();
    } catch (e) {
      // 首次调用：表还没建，建好后重试一次
      await ensureSchema();
      data = await query();
    }
    return json(data, 200);
  } catch (e) {
    return json({ error: '统计服务暂不可用' }, 500);
  }
}
