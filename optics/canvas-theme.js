/* --------------------------------------------------------------------------
   canvas-theme.js —— Canvas 深色适配器
   --------------------------------------------------------------------------
   为什么需要它：
   全站 40 多个实验页把颜色直接写死在 draw() 里（#2c3e50 文字、#fff 背景、
   #ddd 网格），深色模式下会出现"黑底黑字"或刺眼白块。逐页手改上千处不现实，
   所以在 Canvas 2D 上下文外面套一层转换：设置 fillStyle / strokeStyle 时，
   深色模式下自动把浅色换算成对应的深色板，彩色则提亮到深底上可辨的亮度。

   什么时候不生效：
   - 浅色模式：一个字节都不改，视觉与改造前完全一致；
   - 页面显式传入的渐变、图案对象：原样透传，不做处理。

   用法（在拿到 ctx 之后、第一次 draw 之前调用一次即可）：
     if (window.IJCanvas) IJCanvas.adapt(ctx);
   -------------------------------------------------------------------------- */
(function () {
  'use strict';

  /* sRGB 相对亮度的粗算，够用即可 */
  function lum(r, g, b) { return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }
  function sat(r, g, b) {
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx === 0) return 0;
    return (mx - mn) / mx;
  }
  function hex2(n) { var s = n.toString(16); return s.length === 1 ? '0' + s : s; }
  function rgb2hex(r, g, b) {
    return '#' + hex2(Math.max(0, Math.min(255, Math.round(r)))) +
                 hex2(Math.max(0, Math.min(255, Math.round(g)))) +
                 hex2(Math.max(0, Math.min(255, Math.round(b))));
  }

  /* 把颜色往目标亮度提，色相和饱和度尽量保留 */
  function lift(r, g, b, targetL) {
    var L = lum(r, g, b);
    if (L >= targetL) return [r, g, b];
    var k = 0;
    /* 逐次向白色混入，直到够亮 */
    while (L < targetL && k < 24) {
      k++;
      var f = k * 0.06;
      var nr = r + (255 - r) * f;
      var ng = g + (255 - g) * f;
      var nb = b + (255 - b) * f;
      r = nr; g = ng; b = nb;
      L = lum(r, g, b);
    }
    return [r, g, b];
  }

  /* 把颜色整体向黑或向白混合，直到达到目标亮度（保留色相走向） */
  function shade(r, g, b, target) {
    var L = lum(r, g, b);
    if (Math.abs(L - target) < 0.02) return [r, g, b];
    var to = (L < target) ? 255 : 0;
    var cr = r, cg = g, cb = b, k = 0;
    while (Math.abs(lum(cr, cg, cb) - target) > 0.02 && k < 40) {
      k++;
      var f = k * 0.045;
      cr = r + (to - r) * f;
      cg = g + (to - g) * f;
      cb = b + (to - b) * f;
    }
    return [cr, cg, cb];
  }

  function convert(r, g, b) {
    var L = lum(r, g, b), S = sat(r, g, b);

    if (S < 0.14) {
      /* 纯白不动：canvas 里 #ffffff 绝大多数是"压在彩色上的标注文字"，
         换成深色就等于把字擦掉了。真正需要变暗的是近白填充（#fafbfc 之类）。 */
      if (L > 0.985) return [r, g, b];
      /* 灰阶：按亮度映射到深色板，保持"越浅越亮"的相对关系 */
      if (L > 0.94) return [24, 33, 47];      /* 近白 → 面板底色 */
      if (L > 0.80) return [30, 42, 59];      /* 近白 → 次级面板 */
      if (L > 0.62) return [44, 58, 77];      /* 浅灰 → 分隔线 */
      if (L > 0.42) return [110, 130, 150];   /* 中灰 → 辅助线 */
      if (L > 0.22) return [150, 170, 190];   /* 深灰 → 次要文字 */
      return [232, 238, 247];                 /* 近黑 → 主文字 */
    }

    /* 彩色：亮度镜像。
       亮色大面积填充（米黄细胞壁、淡紫细胞核、浅蓝水）在深底上会变成刺眼亮块，
       按目标亮度压暗并保留色相；深色的线条/文字则提亮到深底上可读。 */
    if (L > 0.86) return shade(r, g, b, 0.30);
    if (L > 0.55) return shade(r, g, b, 0.40);
    if (L > 0.30) return shade(r, g, b, 0.55);
    return shade(r, g, b, 0.68);
  }

  /* 灰度（色觉无障碍）：全色盲等模式下把彩色按感知亮度压成灰阶，
     并做一点对比拉伸，保证白底上仍能分辨线条与文字。 */
  function toGray(r, g, b) {
    var L = lum(r, g, b);
    var v = 255 * Math.pow(L, 0.95);
    v = 128 + (v - 128) * 1.15;
    v = Math.max(0, Math.min(255, Math.round(v)));
    return [v, v, v];
  }

  /* 当前转换模式：'off' 原样 / 'dark' 深色 / 'gray' 色觉灰度 */
  var MODE = 'off';

  function colorIsOn() {
    try {
      return (localStorage.getItem('colorTheme') || 'normal') !== 'normal';
    } catch (e) { return false; }
  }

  function refreshMode() {
    var next = 'off';
    if (colorIsOn()) {
      next = 'gray';
    } else if (window.IJP && window.IJP.isDark) {
      next = window.IJP.isDark() ? 'dark' : 'off';
    } else {
      try {
        var m = localStorage.getItem('ijhub_mode') || 'auto';
        var dark = m === 'dark' || (m === 'auto' && window.matchMedia &&
                    window.matchMedia('(prefers-color-scheme: dark)').matches);
        next = dark ? 'dark' : 'off';
      } catch (e) {}
    }
    if (next !== MODE) { MODE = next; cache = {}; }
    return MODE;
  }
  refreshMode();

  if (window.addEventListener) {
    window.addEventListener('themechange', refreshMode);
    window.addEventListener('modechange', refreshMode);
    try {
      var mqDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
      if (mqDark && mqDark.addEventListener) mqDark.addEventListener('change', refreshMode);
    } catch (e) {}
  }

  var cache = {};

  function convColor(v) {
    var mode = MODE;
    if (mode === 'off' || typeof v !== 'string') return v;
    var key = mode + '|' + v;
    if (Object.prototype.hasOwnProperty.call(cache, key)) return cache[key];

    var s = v.trim();
    var out = v;
    var m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(s);

    if (m) {
      var h = m[1];
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var r = parseInt(h.substr(0, 2), 16);
      var g = parseInt(h.substr(2, 2), 16);
      var b = parseInt(h.substr(4, 2), 16);
      var c = (mode === 'gray') ? toGray(r, g, b) : convert(r, g, b);
      out = rgb2hex(c[0], c[1], c[2]);
    } else {
      var mr = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);
      if (mr) {
        var rr = parseFloat(mr[1]), gg = parseFloat(mr[2]), bb = parseFloat(mr[3]);
        var al = mr[4] === undefined ? 1 : parseFloat(mr[4]);
        if (mode === 'gray') {
          var gc = toGray(rr, gg, bb);
          out = 'rgba(' + gc[0] + ',' + gc[1] + ',' + gc[2] + ',' + al + ')';
        } else if (al < 1 && lum(rr, gg, bb) > 0.75) {
          /* 半透明浅色（高光叠层、浅色大填充）在深底上会糊成亮灰，统一压淡；
             纯白文字用不透明 #fff，不受这里影响 */
          var na = Math.min(0.5, al * 0.16);
          out = 'rgba(255,255,255,' + na.toFixed(3) + ')';
        } else if (al < 1 && lum(rr, gg, bb) < 0.25) {
          /* 半透明深色是"次要文字/刻度"，深底上必须反过来变亮 */
          out = 'rgba(210,225,240,' + Math.min(0.95, al * 1.1).toFixed(3) + ')';
        } else {
          var cc = convert(rr, gg, bb);
          out = 'rgba(' + Math.round(cc[0]) + ',' + Math.round(cc[1]) + ',' +
                Math.round(cc[2]) + ',' + al + ')';
        }
      }
    }
    cache[key] = out;
    return out;
  }

  function adapt(ctx) {
    if (!ctx) return ctx;
    if (ctx.__ijAdapted) { ctx.__ijEnabled = !!(window.IJP && IJP.isDark()); return ctx; }
    ctx.__ijAdapted = true;

    function live() { return MODE !== 'off'; }

    ['fillStyle', 'strokeStyle', 'shadowColor'].forEach(function (prop) {
      var desc = Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(ctx), prop
      );
      if (!desc || !desc.get || !desc.set) return;
      try {
        Object.defineProperty(ctx, prop, {
          configurable: true,
          get: function () { return desc.get.call(ctx); },
          set: function (v) {
            var on = (MODE === 'gray') || (MODE === 'dark' && !window.IJCanvas.bypass);
            desc.set.call(ctx, on ? convColor(v) : v);
          }
        });
      } catch (e) { /* 老浏览器不支持实例级覆盖，退化为不改 */ }
    });

    /* 渐变也要过一遍，否则渐变里的浅色会留一片白 */
    ['createLinearGradient', 'createRadialGradient'].forEach(function (name) {
      var orig = ctx[name];
      if (typeof orig !== 'function') return;
      ctx[name] = function () {
        var g = orig.apply(ctx, arguments);
        var add = g.addColorStop;
        g.addColorStop = function (offset, color) {
          var on = (MODE === 'gray') || (MODE === 'dark' && !window.IJCanvas.bypass);
          return add.call(g, offset, on ? convColor(color) : color);
        };
        return g;
      };
    });

    return ctx;
  }

  /* bypass = true 时颜色原样通过。
   给"自己已经按明暗写了两套配色"的页面用（天空、海水这类大面积场景色），
   否则手写的暗色会被适配器当成"偏暗的彩色"又提亮回来。 */
  window.IJCanvas = { adapt: adapt, convert: convColor, bypass: false };

  /* 自动接入：拦截 getContext('2d')，页面不必再逐处调用 IJCanvas.adapt(ctx) */
  (function () {
    if (!window.HTMLCanvasElement) return;
    var proto = window.HTMLCanvasElement.prototype;
    var orig = proto.getContext;
    if (!orig || orig.__ijAuto) return;
    proto.getContext = function (type) {
      var ctx = orig.apply(this, arguments);
      try {
        if (ctx && String(type).toLowerCase().indexOf('2d') === 0) adapt(ctx);
      } catch (e) {}
      return ctx;
    };
    proto.getContext.__ijAuto = true;
  })();
})();
