/* ==========================================================================
   shared/common2.js  —  增量脚本层（v2）
   规则：不修改 shared/common.js，本文件在其之后加载，只做「新增 + 增强」。
         全局只暴露 4 个对象：IJIcon / IJMode / IJToast / IJVersion / IJNav。
   红线：不使用 ES Module、全部 IIFE、不使用 alert()、不监听全局 touch 事件。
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
    'panel':        '<rect x="3" y="3" width="18" height="18" rx="2.4"/><path d="M9 3v18"/>'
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
  var UPDATED = '2026年12月8日';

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
   5. IJ_NAV + IJNav —— 侧栏分组数据与手风琴
   数据放这里（不进 CSS），外观全在 style2.css
   -------------------------------------------------------------------------- */
(function () {
  /* 分组配置：新增学科只改这一处 */
  window.IJ_NAV = {
    head: [
      { key: 'all',    label: '全部',     filter: 'all' },
      { key: 'search', label: '搜索',     href: 'search.html' },
      { key: 'recent', label: '最近查看', filter: 'recent' }
    ],
    groups: [
      { key: 'sci',  name: '理科', ids: ['math', 'optics', 'acoustics', 'mechanics', 'motion', 'electricity', 'chemistry', 'biology', 'geography'] },
      { key: 'art',  name: '文科', ids: ['chinese', 'english', 'history', 'politics'] },
      { key: 'more', name: '更多', ids: ['exercises', 'download', 'else'] }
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

  /* 高度重算：解决 iOS 字体晚加载导致 scrollHeight 偏小、最后一项被切 */
  function reflow(acc) {
    var body = acc.querySelector('.acc-body');
    var inner = acc.querySelector('.acc-inner');
    if (!body || !inner) return;
    if (acc.classList.contains('open')) {
      body.style.transition = 'none';
      body.style.maxHeight = inner.scrollHeight + 'px';
      void body.offsetHeight;
      body.style.transition = '';
    }
  }

  function setAcc(acc, open, instant) {
    var body = acc.querySelector('.acc-body');
    var inner = acc.querySelector('.acc-inner');
    var head = acc.querySelector('.acc-head');
    if (!body || !inner || !head) return;

    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    acc.classList.toggle('open', !!open);

    if (instant || reduce) body.style.transition = 'none';
    body.style.maxHeight = open ? (inner.scrollHeight + 'px') : '0px';
    if (instant || reduce) {
      void body.offsetHeight;
      body.style.transition = '';
    }
  }

  /* A 方案：展开后若整组放不下，把组头吸到侧栏顶部下方 8px */
  function stickToTop(acc) {
    var rail = acc.closest ? acc.closest('.sidebar') : null;
    if (!rail) return;
    var headH = acc.querySelector('.acc-head') ? acc.querySelector('.acc-head').offsetHeight : 0;
    var inner = acc.querySelector('.acc-inner');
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

  /* 渲染侧栏骨架。opts: { container, labs, onFilter } */
  function render(opts) {
    opts = opts || {};
    var box = opts.container;
    if (!box) return null;
    var LABS = opts.labs || window.LABS_DATA || [];
    var NAV = window.IJ_NAV;

    /* 未知分类自动并入理科，保持数据驱动 */
    var known = {};
    NAV.groups.forEach(function (g) { g.ids.forEach(function (id) { known[id] = true; }); });
    var extra = [];
    LABS.forEach(function (c) { if (!known[c.id]) extra.push(c.id); });
    if (extra.length) NAV.groups[0].ids = NAV.groups[0].ids.concat(extra);

    var html = '';
    NAV.head.forEach(function (h) {
      if (h.href) {
        html += '<a class="sidebar-item s-search" href="' + h.href + '">' + h.label + '</a>';
      } else {
        var act = h.filter === 'all' ? ' active' : '';
        html += '<button type="button" class="sidebar-item' + act + '" data-filter="' + h.filter + '">' + h.label + '</button>';
      }
    });

    NAV.groups.forEach(function (g) {
      var items = [];
      g.ids.forEach(function (id) {
        var cat = LABS.filter(function (c) { return c.id === id; })[0];
        if (cat) items.push(cat);
      });
      if (!items.length) return;

      html += '<div class="acc" data-group="' + g.key + '">';
      html +=   '<button type="button" class="acc-head" aria-expanded="false" aria-controls="acc-' + g.key + '">';
      html +=     '<span class="acc-label">' + g.name + '</span>';
      html +=     '<span class="acc-chevron" aria-hidden="true">' + window.IJIcon.svg('chevron', 16) + '</span>';
      html +=   '</button>';
      html +=   '<div class="acc-body" id="acc-' + g.key + '" role="group" aria-label="' + g.name + '"><div class="acc-inner">';
      items.forEach(function (c) {
        html += '<button type="button" class="sidebar-item" data-filter="' + c.id + '">' + c.name + '</button>';
      });
      html +=   '</div></div>';
      html += '</div>';
    });

    box.innerHTML = html;

    var st = accState();
    var accs = box.querySelectorAll('.acc');
    for (var i = 0; i < accs.length; i++) {
      var k = accs[i].dataset.group;
      var open = (k in st) ? !!st[k] : (k === 'sci');
      setAcc(accs[i], open, true);
    }

    /* 字体加载完成后重算所有已展开组的高度，根治末项被切 */
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () {
        var opens = box.querySelectorAll('.acc.open');
        for (var j = 0; j < opens.length; j++) reflow(opens[j]);
      });
    }

    /* 内容高度变化（字体、缩放、折行）也即时重算 */
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function (entries) {
        entries.forEach(function (en) {
          var acc = en.target.closest ? en.target.closest('.acc') : null;
          if (acc) reflow(acc);
        });
      });
      box.querySelectorAll('.acc-inner').forEach(function (n) { ro.observe(n); });
    }

    /* 点击：手风琴 / 筛选 */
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
        return;
      }
      var item = e.target.closest ? e.target.closest('.sidebar-item') : null;
      if (!item || !item.dataset.filter) return;
      var all = box.querySelectorAll('.sidebar-item');
      for (var n = 0; n < all.length; n++) all[n].classList.remove('active');
      item.classList.add('active');
      if (opts.onFilter) opts.onFilter(item.dataset.filter);
    });

    return {
      box: box,
      /* 外部要高亮某个分类时调用：自动展开所属组并滚到可见 */
      activate: function (catId) {
        var item = box.querySelector('.sidebar-item[data-filter="' + catId + '"]');
        if (!item) return null;
        var acc = item.closest ? item.closest('.acc') : null;
        if (acc && acc.querySelector('.acc-head').getAttribute('aria-expanded') !== 'true') {
          setAcc(acc, true);
          var gk = acc.dataset.group;
          var state = accState();
          state[gk] = 1;
          saveAcc(state);
        }
        var all = box.querySelectorAll('.sidebar-item');
        for (var n = 0; n < all.length; n++) all[n].classList.remove('active');
        item.classList.add('active');
        if (item.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
        return item;
      },
      reflowAll: function () {
        var opens = box.querySelectorAll('.acc.open');
        for (var j = 0; j < opens.length; j++) reflow(opens[j]);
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
   7. 自动挂载：顶栏开关 + target=_blank 补 rel
   -------------------------------------------------------------------------- */
(function () {
  function boot() {
    if (window.IJMode) window.IJMode.mountTopbar();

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
