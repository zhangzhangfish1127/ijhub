// functions/api/stats.js
// 在线人数统计 —— 当前在线（5 分钟内有心跳）与今日访问（北京时间自然日去重）
//
//   POST /api/stats?action=ping   访客打卡，写入后返回最新计数
//   GET  /api/stats               只读取计数，不记录
//
// 依赖 Cloudflare D1 绑定：变量名 DB（Pages 项目 → 设置 → 绑定 → D1 数据库）
// 表结构由函数首次调用时自动创建，无需手动执行 SQL。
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
    visitor = String((body && body.visitor) || '').slice(0, 64).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!visitor) return json({ error: '缺少 visitor 参数' }, 400);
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
  }

  async function query() {
    if (visitor) {
      // 30 秒内重复打卡不重复写，省写入次数
      await env.DB.prepare(
        'INSERT INTO visits (day, visitor, last_seen) VALUES (?1, ?2, ?3) ' +
        'ON CONFLICT(day, visitor) DO UPDATE SET last_seen = excluded.last_seen ' +
        'WHERE excluded.last_seen - visits.last_seen > 30000'
      ).bind(day, visitor, now).run();
      // 约 2% 概率顺手清掉 30 天前的旧记录
      if (Math.random() < 0.02) {
        await env.DB.prepare('DELETE FROM visits WHERE day < ?1')
          .bind(new Date(now + CN_OFFSET - 30 * 86400000).toISOString().slice(0, 10)).run();
      }
    }
    const online = await env.DB.prepare('SELECT COUNT(*) AS c FROM visits WHERE last_seen >= ?1')
      .bind(now - ONLINE_WINDOW).first();
    const today = await env.DB.prepare('SELECT COUNT(*) AS c FROM visits WHERE day = ?1')
      .bind(day).first();
    return {
      online: (online && online.c) || 0,
      today: (today && today.c) || 0,
      day: day,
    };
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
