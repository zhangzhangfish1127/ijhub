/* ==========================================================================
   shared/common.js  —  全站公共脚本（v2.2.6 合并版）
   原 common.js + common2.js 已合并为单文件，页面只需引用本文件。
   全局暴露：App（色觉主题）· IJIcon · IJMode · IJToast · IJVersion · IJNav · IJP
   红线：不使用 ES Module、全部 IIFE、不使用 alert()、不监听全局 touch 事件。
   ========================================================================== */

/* ===== 以下为原 common.js ===== */
// 1. 自动注入网站图标（Favicon）
(function () {
  var link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/png';
  link.href = '/shared/favicon.png';
  document.head.appendChild(link);
})();

// 2. 色觉模式 + 顶部栏
(function () {
  var THEMES = {
    normal:        { name: '视光无障碍选项',   ray1: '#e74c3c', ray2: '#27ae60', ray3: '#f39c12', normal: '#7f8c8d', obj: '#e74c3c', img: '#2980b9', lens: '#3498db', mirror: '#34495e' },
    protanopia:    { name: '红色盲', ray1: '#3498db', ray2: '#f1c40f', ray3: '#9b59b6', normal: '#7f8c8d', obj: '#2980b9', img: '#8e44ad', lens: '#34495e', mirror: '#2c3e50' },
    deuteranopia:  { name: '绿色盲', ray1: '#2980b9', ray2: '#f39c12', ray3: '#8e44ad', normal: '#7f8c8d', obj: '#2980b9', img: '#8e44ad', lens: '#34495e', mirror: '#2c3e50' },
    tritanopia:    { name: '蓝色盲', ray1: '#e74c3c', ray2: '#16a085', ray3: '#e91e63', normal: '#7f8c8d', obj: '#c0392b', img: '#e91e63', lens: '#2c3e50', mirror: '#2c3e50' },
    achromatopsia: { name: '全色盲', ray1: '#000000', ray2: '#777777', ray3: '#999999', normal: '#aaaaaa', obj: '#222222', img: '#666666', lens: '#444444', mirror: '#111111' }
  };

  var ZH = {
    'common.home': '← 返回主页',
    'common.play': '▶ 播放',
    'common.pause': '⏸ 暂停',
    'common.reset': '↺ 重置',
    'common.panel': '控制面板',
    'common.speed': '速度',
    'common.direction': '方向',
    'common.playMode': '播放模式',
    'common.cm': 'cm'
  };

  function getThemeName() { return localStorage.getItem('colorTheme') || 'normal'; }
  function getTheme() { return THEMES[getThemeName()] || THEMES.normal; }
  function setThemeName(name) {
    localStorage.setItem('colorTheme', name);
    window.dispatchEvent(new Event('themechange'));
  }
  function t(key) { return ZH[key] || key; }

  function injectTopbar() {
    if (document.getElementById('labTopbar')) return;
    var box = document.createElement('div');
    box.id = 'labTopbar';
    box.className = 'lab-topbar';
    var themeOpts = Object.keys(THEMES).map(function (k) {
      return '<option value="' + k + '"' + (k === getThemeName() ? ' selected' : '') + '>' + THEMES[k].name + '</option>';
    }).join('');
    box.innerHTML = '<label>👁 <select id="labThemeSel">' + themeOpts + '</select></label>';
    document.body.appendChild(box);
    box.querySelector('#labThemeSel').addEventListener('change', function (e) {
      setThemeName(e.target.value);
    });
  }

  window.App = {
    t: t,
    getTheme: getTheme,
    getThemeName: getThemeName,
    setTheme: setThemeName,
    injectTopbar: injectTopbar,
    applyLang: function () { /* 保留兼容 */ }
  };
})();

// 3. 自动注入"回到顶部"按钮
(function () {
  // 防止重复注入
  if (document.getElementById('backToTopBtn')) return;

  var btn = document.createElement('div');
  btn.id = 'backToTopBtn';
  btn.innerHTML = '↑';
  btn.style.cssText = `
    position: fixed; bottom: 30px; right: 30px;
    width: 44px; height: 44px; border-radius: 50%;
    background: #3498db; color: #fff; font-size: 22px;
    display: flex; justify-content: center; align-items: center;
    cursor: pointer; box-shadow: 0 4px 12px rgba(52,152,219,0.3);
    opacity: 0; pointer-events: none; transition: 0.3s; z-index: 999;
  `;
  document.body.appendChild(btn);

  window.addEventListener('scroll', function () {
    if (window.scrollY > 200) {
      btn.style.opacity = '1'; btn.style.pointerEvents = 'auto';
    } else {
      btn.style.opacity = '0'; btn.style.pointerEvents = 'none';
    }
  });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ==========================================================================
   增量增强层（原 common2.js）
   1 IJIcon 内联 SVG 图标   2 IJMode 明暗三态   3 IJToast 页内提示
   4 IJVersion 版本徽标     5 IJNav 侧栏手风琴  6 回到顶部增强
   6.5 IJP Canvas 调色板    7 自动挂载
   ========================================================================== */
/* --------------------------------------------------------------------------
   1. IJIcon —— 内联 SVG 线稿工厂
   stroke="currentColor"，随明暗/色觉主题自动变色（base64 固定色在深色下会糊）
   -------------------------------------------------------------------------- */
(function () {
  var P = {
    'arrow-left':  '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>',
    'arrow-up':    '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
    'arrow-down':  '<path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/>',
    'chevron':     '<path d="M9 6l6 6-6 6"/>',
    'play':        '<path d="M7 4.8v14.4L19.2 12z" stroke-linejoin="round"/>',
    'pause':       '<path d="M8.5 4.8v14.4"/><path d="M15.5 4.8v14.4"/>',
    'reset':       '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v4.2h4.2"/>',
    'close':       '<path d="M18 6L6 18"/><path d="M6 6l12 12"/>',
    'download':    '<path d="M12 3.5v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M4 19.5h16"/>',
    'upload':      '<path d="M12 15.5v-11"/><path d="M7.5 8.5L12 4l4.5 4.5"/><path d="M4 19.5h16"/>',
    'sun':         '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2.2M12 19.4v2.2M4.4 4.4l1.6 1.6M18 18l1.6 1.6M2.4 12h2.2M19.4 12h2.2M4.4 19.6L6 18M18 6l1.6-1.6"/>',
    'moon':        '<path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8z"/>',
    'auto':        '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6v16.8"/><path d="M12 3.6a8.4 8.4 0 0 1 0 16.8z" fill="currentColor" stroke="none"/>',
    'panel':        '<rect x="3" y="3" width="18" height="18" rx="2.4"/><path d="M9 3v18"/>',
    'eye':          '<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>'
  };

  function svg(name, size) {
    var body = P[name];
    if (!body) return '';
    var s = size || 16;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  window.IJIcon = {
    svg: svg,
    /* 把 <button> / <span> 的 innerHTML 换成线稿图标，文字部分保留 */
    paint: function (el, name, size) {
      if (!el) return;
      var txt = (el.getAttribute('data-label') || '').trim();
      el.innerHTML = svg(name, size) + (txt ? '<span>' + txt + '</span>' : '');
    }
  };
})();

/* --------------------------------------------------------------------------
   2. IJMode —— 明暗三态（light / dark / auto）
   与色觉模式互斥：色觉非 normal 时，明暗开关隐藏，页面强制浅色
   -------------------------------------------------------------------------- */
(function () {
  var KEY = 'ijhub_mode';
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function raw() {
    try {
      var v = localStorage.getItem(KEY);
      return (v === 'light' || v === 'dark' || v === 'auto') ? v : 'auto';
    } catch (e) { return 'auto'; }
  }

  /* 色觉模式是否接管：非 normal 一律不走深色 */
  function colorOverride() {
    var c = 'normal';
    try { c = localStorage.getItem('colorTheme') || 'normal'; } catch (e) {}
    return c !== 'normal';
  }

  function resolved() {
    if (colorOverride()) return 'light';
    var m = raw();
    if (m === 'light') return 'light';
    if (m === 'dark') return 'dark';
    return (mq && mq.matches) ? 'dark' : 'light';
  }

  function apply() {
    var over = colorOverride();
    if (over) {
      root.removeAttribute('data-mode');
      root.setAttribute('data-color-mode', 'on');
    } else {
      root.removeAttribute('data-color-mode');
      if (resolved() === 'dark') root.setAttribute('data-mode', 'dark');
      else root.removeAttribute('data-mode');
    }
    syncButtons();
    try {
      window.dispatchEvent(new CustomEvent('modechange', {
        detail: { mode: raw(), resolved: resolved(), colorOverride: over }
      }));
    } catch (e) {
      window.dispatchEvent(new Event('modechange'));
    }
  }

  function set(mode) {
    if (mode !== 'light' && mode !== 'dark' && mode !== 'auto') return;
    try { localStorage.setItem(KEY, mode); } catch (e) {}
    apply();
  }

  var buttons = [];

  function syncButtons() {
    var m = raw();
    var over = colorOverride();
    buttons.forEach(function (b) {
      if (!b) return;
      b.setAttribute('aria-pressed', (!over && b.dataset.mode === m) ? 'true' : 'false');
    });
    var wrap = document.querySelector('.mode-switch');
    if (wrap) wrap.hidden = over;
  }

  /* 挂到右上角顶栏（common.js 的 #labTopbar）右侧 */
  function mountTopbar() {
    var bar = document.getElementById('labTopbar');
    if (!bar) return;
    if (bar.querySelector('.mode-switch')) return;

    var wrap = document.createElement('div');
    wrap.className = 'mode-switch';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', '界面明暗');

    var defs = [
      { mode: 'light', icon: 'sun',  label: '浅色模式' },
      { mode: 'auto',  icon: 'auto', label: '跟随系统' },
      { mode: 'dark',  icon: 'moon', label: '深色模式' }
    ];

    defs.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.mode = d.mode;
      b.title = d.label;
      b.setAttribute('aria-label', d.label);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = window.IJIcon.svg(d.icon, 15);
      b.addEventListener('click', function () { set(d.mode); });
      wrap.appendChild(b);
      buttons.push(b);
    });

    bar.appendChild(wrap);
    syncButtons();
  }

  /* 系统主题变化时，只有 auto 需要重绘 */
  if (mq) {
    var onSys = function () { if (raw() === 'auto') apply(); };
    if (mq.addEventListener) mq.addEventListener('change', onSys);
    else if (mq.addListener) mq.addListener(onSys);
  }

  /* common.js 切换色觉时同步（它会 dispatch themechange） */
  window.addEventListener('themechange', apply);

  window.IJMode = {
    get: raw,
    set: set,
    resolved: resolved,
    apply: apply,
    mountTopbar: mountTopbar,
    isColorOverride: colorOverride
  };
})();

/* --------------------------------------------------------------------------
   3. IJToast —— 页内浮动提示，替代 alert()
   -------------------------------------------------------------------------- */
(function () {
  var el = null;
  var timer = null;

  function ensure() {
    if (el && document.body.contains(el)) return el;
    el = document.createElement('div');
    el.className = 'ij-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
    return el;
  }

  window.IJToast = {
    show: function (msg, ms) {
      var box = ensure();
      box.textContent = String(msg == null ? '' : msg);
      /* 强制回流，保证连续调用也能重放动画 */
      void box.offsetWidth;
      box.classList.add('show');
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        box.classList.remove('show');
        timer = null;
      }, ms || 2600);
    }
  };
})();

/* --------------------------------------------------------------------------
   4. IJVersion —— 更新日期 + 版本号
   主页：总第 2.2.6 版；其余页：第 N 版（各自独立递增）
   -------------------------------------------------------------------------- */
(function () {
  var UPDATED = '2027年1月1日';

  function render(opts) {
    opts = opts || {};
    var footer = document.querySelector('.site-footer');
    if (!footer) return;
    if (footer.querySelector('.ver')) return;

    var text = opts.total
      ? '更新至 ' + UPDATED + ' · 总第 <span class="vnum">' + opts.total + '</span> 版'
      : '更新至 ' + UPDATED + ' · 第 <span class="vnum">' + (opts.page || 1) + '</span> 版';

    var span = document.createElement('span');
    span.className = 'ver';
    span.innerHTML = text;
    footer.appendChild(span);
  }

  window.IJVersion = { render: render, updated: UPDATED };
})();

/* --------------------------------------------------------------------------
   4.5 IJStats —— 在线人数（当前在线 / 今日访问）
   数据由 functions/api/stats.js 提供；访客由服务端按 IP + User-Agent 识别，
   前端 visitor ID 只在服务端拿不到 IP 时作兜底。
   未配置或请求失败时静默不显示。
   -------------------------------------------------------------------------- */
(function () {
  var VID_KEY = 'ijhub_vid';
  var PING_GAP = 4 * 60 * 1000;   /* 停留超过 4 分钟补一次心跳，保住「在线」 */
  var lastPing = 0;
  var shown = false;

  function visitorId() {
    var v = '';
    try { v = localStorage.getItem(VID_KEY) || ''; } catch (e) {}
    if (!v) {
      v = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { localStorage.setItem(VID_KEY, v); } catch (e) {}
    }
    return v;
  }

  /* 只在首页左侧栏底部显示，其余页面不请求统计接口 */
  function host() {
    return document.querySelector('.side-rail');
  }

  function paint(data) {
    var side = host();
    if (!side) return;
    var el = side.querySelector('.sidebar-stats');
    if (!el) {
      el = document.createElement('div');
      el.className = 'sidebar-stats';
      side.appendChild(el);
    }
    var html = '当前在线 <b>' + data.online + '</b> 人 · 今日访问 <b>' + data.today + '</b> 人';
    if (typeof data.todayYou === 'number' && data.todayYou > 0) {
      html += '<br>你是今日第 <b>' + data.todayYou + '</b> 人';
    }
    el.innerHTML = html;
  }

  function ping() {
    if (window.fetch === undefined) return;
    if (!host()) return;
    if (navigator.onLine === false) return;
    if (Date.now() - lastPing < 30000 && shown) return;
    lastPing = Date.now();
    try {
      fetch('/api/stats?action=ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor: visitorId() })
      }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (d && typeof d.online === 'number' && typeof d.today === 'number') {
            shown = true;
            paint(d);
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  function boot() {
    if (!host()) return;
    ping();
    setInterval(function () {
      if (document.visibilityState !== 'hidden') ping();
    }, PING_GAP);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && Date.now() - lastPing > PING_GAP) ping();
    });
  }

  window.IJStats = { ping: ping };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* --------------------------------------------------------------------------
   5. IJ_NAV + IJNav —— 侧栏分组数据与手风琴
   数据放这里（不进 CSS），外观全在 style2.css
   -------------------------------------------------------------------------- */
(function () {
  /* 导航配置：一级列表（全部 / 精选 / 最近查看 / 习题）+ 可展开的「分类」二级菜单 + 资源下载。
     分类下的分区（科学 / 数学 / 社会 / 语文 / 英语）点击只滚动定位到内容区对应区块。 */
  window.IJ_NAV = {
    head: [
      { key: 'all',       label: '全部',     filter: 'all' },
      { key: 'new',       label: '精选',     filter: 'new' },
      { key: 'recent',    label: '最近查看', filter: 'recent' },
      { key: 'exercises', label: '习题',     cat: 'exercises' }
    ],
    groups: [
      { key: 'cat', name: '分类', sections: [
        { key: 'science', name: '科学', ids: ['optics', 'acoustics', 'mechanics', 'motion', 'electricity', 'chemistry', 'biology'] },
        { key: 'math',    name: '数学', ids: ['math'] },
        { key: 'society', name: '社会', ids: ['geography', 'history', 'politics'] },
        { key: 'chinese', name: '语文', ids: ['chinese'] },
        { key: 'english', name: '英语', ids: ['english'] }
      ]}
    ],
    tail: [
      { key: 'download', label: '资源下载', cat: 'download' }
    ]
  };

  var ACC_KEY = 'ijhub_acc';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function accState() {
    try {
      var s = JSON.parse(localStorage.getItem(ACC_KEY) || '{}');
      return (s && typeof s === 'object') ? s : {};
    } catch (e) { return {}; }
  }
  function saveAcc(s) {
    try { localStorage.setItem(ACC_KEY, JSON.stringify(s)); } catch (e) {}
  }

  /* 直接子元素查找（嵌套 .acc 时不能用 querySelector，会摸到子组里的） */
  function kid(acc, cls) {
    for (var i = 0; i < acc.children.length; i++) {
      if (acc.children[i].classList && acc.children[i].classList.contains(cls)) return acc.children[i];
    }
    return null;
  }
  /* .acc-inner 在 .acc-body 里面，是 .acc 的孙元素 */
  function innerOf(acc) {
    var body = kid(acc, 'acc-body');
    if (!body) return null;
    for (var i = 0; i < body.children.length; i++) {
      if (body.children[i].classList && body.children[i].classList.contains('acc-inner')) return body.children[i];
    }
    return null;
  }

  /* 高度重算：解决 iOS 字体晚加载导致 scrollHeight 偏小、最后一项被切 */
  function reflow(acc, instant) {
    if (!acc.classList.contains('open')) return;
    var body = kid(acc, 'acc-body');
    var inner = innerOf(acc);
    if (!body || !inner) return;
    var h = inner.scrollHeight + 'px';
    if (instant) {
      body.style.transition = 'none';
      body.style.maxHeight = h;
      void body.offsetHeight;
      body.style.transition = '';
    } else {
      body.style.maxHeight = h;
    }
  }

  /* 子组高度变化后，逐级向上重算父组的高度 */
  function reflowUp(acc, instant) {
    while (acc) {
      reflow(acc, instant);
      var p = acc.parentElement;
      acc = (p && p.closest) ? p.closest('.acc') : null;
    }
  }

  function setAcc(acc, open, instant) {
    var body = kid(acc, 'acc-body');
    var inner = innerOf(acc);
    var head = kid(acc, 'acc-head');
    if (!body || !inner || !head) return;

    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    acc.classList.toggle('open', !!open);

    if (instant || reduce) body.style.transition = 'none';
    body.style.maxHeight = open ? (inner.scrollHeight + 'px') : '0px';
    if (instant || reduce) {
      void body.offsetHeight;
      body.style.transition = '';
    }
    /* 展开/收起子组后，把父级高度一起更新 */
    var p = acc.parentElement;
    reflowUp((p && p.closest) ? p.closest('.acc') : null, instant);
  }

  /* A 方案：展开后若整组放不下，把组头吸到侧栏顶部下方 8px（只对最外层组） */
  function stickToTop(acc) {
    var parentAcc = acc.parentElement && acc.parentElement.closest ? acc.parentElement.closest('.acc') : null;
    if (parentAcc) return;
    var rail = acc.closest ? acc.closest('.sidebar') : null;
    if (!rail) return;
    var head = kid(acc, 'acc-head');
    var inner = innerOf(acc);
    var headH = head ? head.offsetHeight : 0;
    var needH = headH + (inner ? inner.scrollHeight : 0);
    var top = acc.offsetTop;
    var viewTop = rail.scrollTop;
    var viewBottom = viewTop + rail.clientHeight;

    if (top + needH <= viewBottom - 8) return;      // 整组已可见，不动
    var target = Math.max(0, top - 8);
    if (Math.abs(target - viewTop) < 4) return;
    if (rail.scrollTo) rail.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    else rail.scrollTop = target;
  }

  /* 只在侧栏内部滚动，不牵动整页（scrollIntoView 会连页面一起滚） */
  function scrollRailTo(item) {
    var rail = item.closest ? item.closest('.sidebar') : null;
    if (!rail) return;
    var r = item.getBoundingClientRect();
    var rr = rail.getBoundingClientRect();
    var pad = 8;
    if (r.top < rr.top + pad) rail.scrollTop -= (rr.top + pad - r.top);
    else if (r.bottom > rr.bottom - pad) rail.scrollTop += (r.bottom - (rr.bottom - pad));
  }

  /* 渲染侧栏骨架。opts: { container, labs, onFilter, onSection, onCategory } */
  function render(opts) {
    opts = opts || {};
    var box = opts.container;
    if (!box) return null;
    var LABS = opts.labs || window.LABS_DATA || [];
    var NAV = window.IJ_NAV;

    /* 未知分类自动并入 科学，保持数据驱动；习题与资源由侧栏直达，不参与合并 */
    var known = { exercises: true, download: true };
    NAV.groups.forEach(function (g) {
      g.sections.forEach(function (s) { s.ids.forEach(function (id) { known[id] = true; }); });
    });
    var extra = [];
    LABS.forEach(function (c) { if (!known[c.id]) extra.push(c.id); });
    if (extra.length && NAV.groups[0] && NAV.groups[0].sections[0]) {
      NAV.groups[0].sections[0].ids = NAV.groups[0].sections[0].ids.concat(extra);
    }

    var html = '';
    NAV.head.forEach(function (h) {
      if (h.href) {
        html += '<a class="sidebar-item s-link" href="' + h.href + '">' + h.label + '</a>';
      } else if (h.cat) {
        html += '<button type="button" class="sidebar-item s-link" data-cat="' + h.cat + '">' + h.label + '</button>';
      } else {
        var act = h.filter === 'all' ? ' active' : '';
        html += '<button type="button" class="sidebar-item' + act + '" data-filter="' + h.filter + '">' + h.label + '</button>';
      }
    });

    NAV.groups.forEach(function (g) {
      var secs = g.sections.map(function (s) {
        var items = [];
        s.ids.forEach(function (id) {
          var cat = LABS.filter(function (c) { return c.id === id; })[0];
          if (cat) items.push(cat);
        });
        return { s: s, items: items };
      }).filter(function (x) { return x.items.length > 0; });
      if (!secs.length) return;

      html += '<div class="acc" data-group="' + g.key + '">';
      html +=   '<button type="button" class="acc-head" aria-expanded="false" aria-controls="acc-' + g.key + '">';
      html +=     '<span class="acc-label">' + g.name + '</span>';
      html +=     '<span class="acc-chevron" aria-hidden="true">' + window.IJIcon.svg('chevron', 16) + '</span>';
      html +=   '</button>';
      html +=   '<div class="acc-body" id="acc-' + g.key + '" role="group" aria-label="' + g.name + '"><div class="acc-inner">';

      secs.forEach(function (x) {
        var total = 0;
        x.items.forEach(function (c) { total += (c.items ? c.items.length : 0); });

        if (x.items.length > 1) {
          /* 第二级：带子项的组（科学 / 社会）→ 三级列出各科 */
          var subKey = g.key + ':' + x.s.key;
          html += '<div class="acc acc-sub" data-group="' + subKey + '">';
          html +=   '<button type="button" class="acc-head" data-sec="' + x.s.key + '" aria-expanded="false" aria-controls="acc-' + subKey + '">';
          html +=     '<span class="acc-label">' + x.s.name + '</span>';
          html +=     '<span class="sub-num">' + total + '</span>';
          html +=     '<span class="acc-chevron" aria-hidden="true">' + window.IJIcon.svg('chevron', 13) + '</span>';
          html +=   '</button>';
          html +=   '<div class="acc-body" id="acc-' + subKey + '" role="group" aria-label="' + x.s.name + '"><div class="acc-inner">';
          x.items.forEach(function (c) {
            var cnt = c.items ? c.items.length : 0;
            html += '<button type="button" class="sidebar-item s-cat" data-cat="' + c.id + '" data-parent="' + x.s.key + '">' +
                    '<span class="cat-name">' + c.name + '</span>' +
                    '<span class="sec-num">' + cnt + '</span>' +
                    '</button>';
          });
          html +=   '</div></div>';
          html += '</div>';
        } else {
          /* 只有一个分类的（数学 / 语文 / 英语）：直接点即定位 */
          html += '<button type="button" class="sidebar-item s-section" data-sec="' + x.s.key + '" data-count="' + total + '">' +
                  '<span class="sec-name">' + x.s.name + '</span>' +
                  '<span class="sec-num">' + total + '</span>' +
                  '</button>';
        }
      });

      html +=   '</div></div>';
      html += '</div>';
    });

    (NAV.tail || []).forEach(function (t) {
      if (t.cat) {
        html += '<button type="button" class="sidebar-item s-link" data-cat="' + t.cat + '">' + t.label + '</button>';
      } else {
        html += '<a class="sidebar-item s-link" href="' + t.href + '">' + t.label + '</a>';
      }
    });

    box.innerHTML = html;

    var st = accState();
    var accs = box.querySelectorAll('.acc');
    for (var i = 0; i < accs.length; i++) {
      var k = accs[i].dataset.group;
      var dflt = (k === 'cat');
      var open = (k in st) ? !!st[k] : dflt;
      setAcc(accs[i], open, true);
    }

    /* 字体加载完成后重算所有已展开组的高度，根治末项被切 */
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () {
        var opens = box.querySelectorAll('.acc.open');
        for (var j = opens.length - 1; j >= 0; j--) reflow(opens[j], true);
      });
    }

    /* 内容高度变化（字体、缩放、折行、子组展开）也即时重算，并向上传播 */
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function (entries) {
        entries.forEach(function (en) {
          var acc = en.target.closest ? en.target.closest('.acc') : null;
          if (acc) reflowUp(acc, false);
        });
      });
      box.querySelectorAll('.acc-inner').forEach(function (n) { ro.observe(n); });
    }

    function clearActive() {
      var act = box.querySelectorAll('.active');
      for (var m = 0; m < act.length; m++) act[m].classList.remove('active');
    }

    /* 点击：手风琴 / 筛选 / 定位 */
    box.addEventListener('click', function (e) {
      var head = e.target.closest ? e.target.closest('.acc-head') : null;
      if (head) {
        var acc = head.closest('.acc');
        var open = head.getAttribute('aria-expanded') === 'true';
        setAcc(acc, !open);
        var gk = acc.dataset.group;
        var state = accState();
        state[gk] = (!open) ? 1 : 0;
        saveAcc(state);
        if (!open) stickToTop(acc);
        /* 二级组（科学 / 社会）的标题：展开的同时定位到对应区块 */
        if (head.dataset.sec) {
          clearActive();
          head.classList.add('active');
          if (opts.onSection) opts.onSection(head.dataset.sec);
        }
        return;
      }
      var item = e.target.closest ? e.target.closest('.sidebar-item') : null;
      if (!item) return;
      if (!item.dataset.sec && !item.dataset.cat && !item.dataset.filter) return;
      clearActive();
      item.classList.add('active');
      if (item.dataset.cat) {
        if (opts.onCategory) opts.onCategory(item.dataset.cat);
        else if (opts.onSection) opts.onSection(item.dataset.parent);
      } else if (item.dataset.sec) {
        if (opts.onSection) opts.onSection(item.dataset.sec);
      } else if (opts.onFilter) {
        opts.onFilter(item.dataset.filter);
      }
    });

    return {
      box: box,
      /* 外部要高亮某个分区/分类时调用：展开所属的顶层组并滚到侧栏可见 */
      activate: function (key) {
        var item = box.querySelector('.sidebar-item[data-sec="' + key + '"]') ||
                   box.querySelector('.acc-sub > .acc-head[data-sec="' + key + '"]') ||
                   box.querySelector('.sidebar-item[data-cat="' + key + '"]') ||
                   box.querySelector('.sidebar-item[data-filter="' + key + '"]');
        if (!item) return null;
        /* 最外层组若折叠则展开；子组不自动展开，只高亮标题 */
        var outer = item.closest ? item.closest('.acc') : null;
        while (outer) {
          var p = outer.parentElement;
          var upper = (p && p.closest) ? p.closest('.acc') : null;
          if (!upper) break;
          outer = upper;
        }
        if (outer && outer.querySelector('.acc-head').getAttribute('aria-expanded') !== 'true') {
          setAcc(outer, true);
          var gk = outer.dataset.group;
          var state = accState();
          state[gk] = 1;
          saveAcc(state);
        }
        clearActive();
        item.classList.add('active');
        scrollRailTo(item);
        return item;
      },
      reflowAll: function () {
        var opens = box.querySelectorAll('.acc.open');
        for (var j = opens.length - 1; j >= 0; j--) reflow(opens[j], true);
      }
    };
  }

  window.IJNav = { render: render };
})();

/* --------------------------------------------------------------------------
   6. 回到顶部按钮增强（common.js 注入的是 div，这里补语义与图标）
   -------------------------------------------------------------------------- */
(function () {
  function enhance() {
    var btn = document.getElementById('backToTopBtn');
    if (!btn) return;

    /* div → button 语义，键盘可达 */
    btn.setAttribute('role', 'button');
    btn.setAttribute('tabindex', '0');
    btn.setAttribute('aria-label', '回到页面顶部');
    btn.innerHTML = window.IJIcon.svg('arrow-up', 20);

    /* 原 inline 样式写死 #3498db，改走主题变量 */
    btn.style.background = 'var(--brand-ink, #1a6fb0)';
    btn.style.color = '#fff';
    btn.style.boxShadow = '0 4px 14px rgba(15,23,42,0.24)';

    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        btn.click();
      }
    });
  }

  /* common.js 在解析时就注入了，DOM 就绪后直接增强即可 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhance);
  } else {
    enhance();
  }
})();

/* --------------------------------------------------------------------------
   6.5 IJP —— Canvas 明暗调色板
   实验页在 draw() 里用 IJP.get() 取色，不再把浅色值写死在绘图代码里
   -------------------------------------------------------------------------- */
(function () {
  var LIGHT = {
    paper:   '#ffffff',
    ink:     '#2c3e50',
    ink2:    '#7f8c8d',
    muted:   '#94a3b8',
    grid:    '#e6eaee',
    axis:    '#9aa5b1',
    glass:   '#c7d6e2',
    metal:   '#5d6d7e',
    block:   '#b8c4cc',
    blockHi: '#c3d2dc',
    blockLo: '#7f929f',
    surface: 'rgba(255,255,255,0.8)',
    shadow:  'rgba(15,23,42,0.14)'
  };
  var DARK = {
    paper:   '#18212f',
    ink:     '#e8eef7',
    ink2:    '#a3b1c4',
    muted:   '#8296ad',
    grid:    '#2b3849',
    axis:    '#54657a',
    glass:   '#3d5064',
    metal:   '#8b98a8',
    block:   '#5b6b7c',
    blockHi: '#6d7f91',
    blockLo: '#44525f',
    surface: 'rgba(210,225,240,0.55)',
    shadow:  'rgba(0,0,0,0.5)'
  };

  window.IJP = {
    isDark: function () {
      return window.IJMode ? window.IJMode.resolved() === 'dark' : false;
    },
    get: function (name) {
      var p = (window.IJMode && window.IJMode.resolved() === 'dark') ? DARK : LIGHT;
      return name ? p[name] : p;
    },
    all: function () {
      return (window.IJMode && window.IJMode.resolved() === 'dark') ? DARK : LIGHT;
    }
  };
})();

/* --------------------------------------------------------------------------
   6.6 IJLab —— 探究模式 / 作业模式（光学实验页共用）
   探究模式：隐藏定理表与结论文字，只留「问题 → 先猜 → 动手记录 → 得出结论」；
   作业模式：保留原来的定理表与结论文字，直接看公式。
   -------------------------------------------------------------------------- */
(function () {
  var KEY = 'ijhub_lab_mode';

  function getMode() {
    try { return localStorage.getItem(KEY) === 'homework' ? 'homework' : 'explore'; }
    catch (e) { return 'explore'; }
  }

  function apply(mode) {
    document.documentElement.setAttribute('data-lab-mode', mode);
    var btns = document.querySelectorAll('.lab-mode button[data-mode]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-mode') === mode;
      btns[i].classList.toggle('active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function setMode(mode) {
    try { localStorage.setItem(KEY, mode); } catch (e) {}
    apply(mode);
    try { window.dispatchEvent(new Event('labmodechange')); } catch (e) {}
  }

  function buildSwitch() {
    if (document.querySelector('.lab-mode')) return;
    var bar = document.createElement('div');
    bar.className = 'lab-mode';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', '学习模式切换');
    bar.innerHTML =
      '<span class="lm-label">学习模式</span>' +
      '<button type="button" data-mode="explore">探究模式</button>' +
      '<button type="button" data-mode="homework">作业模式</button>';
    bar.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-mode]') : null;
      if (b) setMode(b.getAttribute('data-mode'));
    });
    var h1 = document.querySelector('h1');
    var anchor = document.querySelector('.mod-tabs') || h1;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
  }

  /* 合并页：同一页内多个 .lab[data-mod] 的模块切换（tab） */
  function tabs() {
    var labs = document.querySelectorAll('.lab[data-mod]');
    if (labs.length < 2 || document.querySelector('.mod-tabs')) return;
    var bar = document.createElement('div');
    bar.className = 'mod-tabs';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', '实验模块');

    function show(mod) {
      var list = document.querySelectorAll('.lab[data-mod]');
      for (var i = 0; i < list.length; i++) {
        if (list[i].getAttribute('data-mod') === mod) list[i].removeAttribute('hidden');
        else list[i].setAttribute('hidden', '');
      }
      var btns = bar.querySelectorAll('button[data-mod]');
      for (var j = 0; j < btns.length; j++) {
        var on = btns[j].getAttribute('data-mod') === mod;
        btns[j].classList.toggle('active', on);
        btns[j].setAttribute('aria-selected', on ? 'true' : 'false');
        btns[j].tabIndex = on ? 0 : -1;
      }
      /* 被隐藏的模块里 canvas 尺寸为 0，显示后触发一次 resize 让各页重新测量并重绘 */
      requestAnimationFrame(function () {
        try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      });
    }

    for (var i = 0; i < labs.length; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('data-mod', labs[i].getAttribute('data-mod'));
      b.textContent = labs[i].getAttribute('data-label') || labs[i].getAttribute('data-mod');
      bar.appendChild(b);
    }

    bar.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-mod]') : null;
      if (!b) return;
      var mod = b.getAttribute('data-mod');
      show(mod);
      try { history.replaceState(null, '', '#' + mod); } catch (err) {}
    });
    bar.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var btns = bar.querySelectorAll('button[data-mod]');
      var idx = -1;
      for (var k = 0; k < btns.length; k++) if (btns[k] === document.activeElement) idx = k;
      if (idx < 0) return;
      idx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
      btns[idx].focus();
      show(btns[idx].getAttribute('data-mod'));
      try { history.replaceState(null, '', '#' + btns[idx].getAttribute('data-mod')); } catch (err) {}
    });

    var h1 = document.querySelector('h1');
    if (h1 && h1.parentNode) h1.parentNode.insertBefore(bar, h1.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);

    var want = (location.hash || '').replace('#', '');
    var found = false;
    for (var n = 0; n < labs.length; n++) {
      if (labs[n].getAttribute('data-mod') === want) found = true;
    }
    show(found ? want : labs[0].getAttribute('data-mod'));
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function init(cfg) {
    cfg = cfg || {};
    apply(getMode());
    buildSwitch();

    var mainSel = cfg.panel ? '#mod-' + cfg.panel + ' .lab-main' : '.lab-main';
    var main = document.querySelector(mainSel) || document.querySelector('.lab-main') || document.querySelector('main');
    if (!main || cfg.__mounted) return;
    cfg.__mounted = true;

    var card = document.createElement('section');
    card.className = 'inquiry';
    card.setAttribute('aria-label', '探究任务');

    var html = '<h2>探究任务</h2>';
    html += '<p class="iq-q"><b>问题：</b>' + esc(cfg.question) + '</p>';

    if (cfg.guess) {
      html += '<div class="iq-step"><div class="iq-sub">① 先猜一猜</div>';
      if (cfg.guess.q) html += '<p class="iq-q">' + esc(cfg.guess.q) + '</p>';
      html += '<div class="iq-opts" data-guess>';
      for (var i = 0; i < cfg.guess.options.length; i++) {
        html += '<button type="button" class="iq-opt" data-i="' + i + '">' + esc(cfg.guess.options[i]) + '</button>';
      }
      html += '</div><p class="iq-fb" data-gfb aria-live="polite"></p></div>';
    }

    html += '<div class="iq-step"><div class="iq-sub">② 动手做一做</div>';
    html += '<p class="iq-q">' + esc(cfg.tip || '拖动左侧滑块或画布上的物体，多改几组条件，看看画面和读数怎么变。') + '</p>';
    if (cfg.record && cfg.record.cols) {
      html += '<div class="iq-table-wrap"><table class="iq-table"><thead><tr>';
      for (var c = 0; c < cfg.record.cols.length; c++) html += '<th scope="col">' + cfg.record.cols[c] + '</th>';
      html += '</tr></thead><tbody data-rows></tbody></table></div>';
      html += '<button type="button" class="iq-btn" data-rec>记录当前读数</button>';
      html += '<p class="iq-fb" data-rfb aria-live="polite"></p>';
    }
    html += '</div>';

    if (cfg.conclude) {
      html += '<div class="iq-step"><div class="iq-sub">③ 得出结论</div>';
      html += '<p class="iq-q">' + esc(cfg.conclude.q) + '</p>';
      html += '<div class="iq-opts" data-conclude>';
      for (var k = 0; k < cfg.conclude.options.length; k++) {
        html += '<button type="button" class="iq-opt" data-i="' + k + '">' + esc(cfg.conclude.options[k]) + '</button>';
      }
      html += '</div><p class="iq-fb" data-cfb aria-live="polite"></p></div>';
    }

    card.innerHTML = html;
    /* 探究模式下「探究任务」卡放在实验板块（左栏 + 画布）上方；作业模式下该卡隐藏，页面不变 */
    var host = cfg.panel ? document.getElementById('mod-' + cfg.panel) : document.querySelector('.lab');
    if (host && host.parentNode) host.parentNode.insertBefore(card, host);
    else main.appendChild(card);

    /* 先猜：只记选择，不立刻判对错 */
    var gWrap = card.querySelector('[data-guess]');
    if (gWrap) {
      gWrap.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.iq-opt') : null;
        if (!b) return;
        var opts = gWrap.querySelectorAll('.iq-opt');
        for (var i = 0; i < opts.length; i++) opts[i].classList.remove('active');
        b.classList.add('active');
        var fb = card.querySelector('[data-gfb]');
        if (fb) { fb.className = 'iq-fb'; fb.textContent = '已记下你的猜想，动手做一做，看看对不对。'; }
      });
    }

    /* 记录读数 */
    var recBtn = card.querySelector('[data-rec]');
    if (recBtn && cfg.record) {
      recBtn.addEventListener('click', function () {
        var vals = cfg.record.get();
        if (!vals) return;
        var tbody = card.querySelector('[data-rows]');
        var tr = document.createElement('tr');
        for (var i = 0; i < vals.length; i++) {
          var td = document.createElement('td');
          td.textContent = vals[i];
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
        while (tbody.rows.length > 6) tbody.removeChild(tbody.rows[0]);
        var fb = card.querySelector('[data-rfb]');
        if (fb) {
          fb.className = 'iq-fb';
          fb.textContent = '已记录 ' + tbody.rows.length + ' 组数据（最多保留 6 组）';
        }
      });
    }

    /* 结论：点选项立即判定 */
    var cWrap = card.querySelector('[data-conclude]');
    if (cWrap && cfg.conclude) {
      cWrap.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.iq-opt') : null;
        if (!b) return;
        var idx = parseInt(b.getAttribute('data-i'), 10);
        var fb = card.querySelector('[data-cfb]');
        var opts = cWrap.querySelectorAll('.iq-opt');
        for (var i = 0; i < opts.length; i++) opts[i].classList.remove('ok', 'bad');
        if (idx === cfg.conclude.answer) {
          b.classList.add('ok');
          fb.className = 'iq-fb ok';
          fb.innerHTML = '✓ 答对了！' + (cfg.conclude.law ? '<span class="iq-law">' + esc(cfg.conclude.law) + '</span>' : '');
        } else {
          b.classList.add('bad');
          fb.className = 'iq-fb bad';
          fb.textContent = '再想想：' + (cfg.conclude.hint || '回到实验里多改几组条件，再观察一次。');
        }
      });
    }
  }

  window.IJLab = { init: init, tabs: tabs, getMode: getMode, setMode: setMode };
})();

/* --------------------------------------------------------------------------
   7. 自动挂载：顶栏开关 + target=_blank 补 rel
   -------------------------------------------------------------------------- */
(function () {
  /* common.js 注入的顶栏是「👁 + 下拉」，emoji 在深色下会糊。
     这里把眼睛换成内联 SVG 线稿（不改 common.js 一个字符）。 */
  function fixTopbarEye() {
    var label = document.querySelector('#labTopbar label');
    if (!label || label.querySelector('.lab-eye')) return;

    var i, n;
    for (i = label.childNodes.length - 1; i >= 0; i--) {
      n = label.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.indexOf('👁') !== -1) {
        n.nodeValue = n.nodeValue.replace(/👁\s*/g, '');
      }
    }

    var ico = document.createElement('span');
    ico.className = 'lab-eye';
    ico.setAttribute('aria-hidden', 'true');
    ico.innerHTML = window.IJIcon.svg('eye', 16);
    label.insertBefore(ico, label.firstChild);
  }

  function boot() {
    if (window.IJMode) {
      try { window.IJMode.apply(); } catch (e) {}
      window.IJMode.mountTopbar();
    }
    fixTopbarEye();

    var links = document.querySelectorAll('a[target="_blank"]');
    for (var i = 0; i < links.length; i++) {
      var rel = (links[i].getAttribute('rel') || '').split(/\s+/);
      if (rel.indexOf('noopener') === -1) rel.push('noopener');
      if (rel.indexOf('noreferrer') === -1) rel.push('noreferrer');
      links[i].setAttribute('rel', rel.join(' ').trim());
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
