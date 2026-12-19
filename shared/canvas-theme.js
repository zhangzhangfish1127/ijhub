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

    /* 彩色：只把"在深底上会发黑"的颜色提亮。
       本来就够亮的大面积填充（水槽的浅蓝、草地）保持原样，
       否则整片色块被提亮，比白块还刺眼。 */
    if (L < 0.42) return lift(r, g, b, 0.52);
    if (L > 0.88) return [r * 0.86, g * 0.86, b * 0.86];
    return [r, g, b];
  }

  var cache = {};

  function convColor(v) {
    if (typeof v !== 'string') return v;
    var key = v;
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
      var c = convert(r, g, b);
      out = rgb2hex(c[0], c[1], c[2]);
    } else {
      var mr = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s);
      if (mr) {
        var rr = parseFloat(mr[1]), gg = parseFloat(mr[2]), bb = parseFloat(mr[3]);
        var al = mr[4] === undefined ? 1 : parseFloat(mr[4]);
        /* 半透明的浅色多半是"高光叠层"，深色下要压暗而不是提亮 */
        if (al < 1 && lum(rr, gg, bb) > 0.75) {
          /* 高透明度（alpha≥0.6）的白是标注文字，几乎保持；低的是高光叠层，压淡 */
          var na = al >= 0.6 ? Math.min(0.95, al * 0.92) : al * 0.16;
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

    function live() { return !!(window.IJP && IJP.isDark()); }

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
            var on = live() && !window.IJCanvas.bypass;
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
          var on = live() && !window.IJCanvas.bypass;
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
})();
