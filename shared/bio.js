/* --------------------------------------------------------------------------
   bio.js —— 生物学科绘图底座（纯 IIFE，供 biology/ 7 页共用）
   --------------------------------------------------------------------------
   提供三件事：
     1) 画布场景管理：DPR、16:10、设计坐标系（880 × 550）等比铺满、单指拖动、双指缩放、滚轮缩放、点击取点；
     2) 绘图工具笔 pen：圆角矩形 / 椭圆 / 路径（含平滑曲线）/ 引线标注 / 箭头 / 渐变 / 阴影 / 文字；
     3) 统一的手册式视觉：浅色配色写死，深色与色觉由 shared/canvas-theme.js 自动换算。
   -------------------------------------------------------------------------- */
(function () {
  'use strict';

  var W = 880, H = 550;

  /* ---- 路径辅助 ---- */
  function roundRectPath(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function smoothPath(ctx, pts, closed) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }

  /* ---- 画笔 ---- */
  function makePen(ctx) {
    var pen = { ctx: ctx, W: W, H: H };
    var noop = function () {};

    pen.save = function () { ctx.save(); };
    pen.restore = function () { ctx.restore(); };
    pen.clipRR = function (x, y, w, h, r) { roundRectPath(ctx, x, y, w, h, r); ctx.clip(); };
    pen.clipCircle = function (x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip(); };

    pen.shadow = function (color, blur, dy) {
      ctx.shadowColor = color || 'rgba(15,23,42,0.18)';
      ctx.shadowBlur = blur === undefined ? 12 : blur;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = dy === undefined ? 4 : dy;
    };
    pen.noShadow = function () {
      ctx.shadowColor = 'rgba(0,0,0,0)';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    };

    pen.lin = function (x1, y1, x2, y2, stops) {
      var g = ctx.createLinearGradient(x1, y1, x2, y2);
      for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
      return g;
    };
    pen.rad = function (x, y, r0, r1, stops) {
      var g = ctx.createRadialGradient(x, y, r0, x, y, r1);
      for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
      return g;
    };

    function paint(fill, stroke, lw, dash) {
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw === undefined ? 1.5 : lw;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.setLineDash(dash || []);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    pen.rr = function (x, y, w, h, r, fill, stroke, lw, dash) {
      roundRectPath(ctx, x, y, w, h, r);
      paint(fill, stroke, lw, dash);
    };
    pen.rect = function (x, y, w, h, fill, stroke, lw, dash) {
      ctx.beginPath(); ctx.rect(x, y, w, h); paint(fill, stroke, lw, dash);
    };
    pen.ell = function (x, y, rx, ry, fill, stroke, lw, rot, dash) {
      ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, Math.PI * 2);
      paint(fill, stroke, lw, dash);
    };
    pen.circ = function (x, y, r, fill, stroke, lw, dash) {
      ctx.beginPath(); ctx.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); paint(fill, stroke, lw, dash);
    };
    pen.line = function (x1, y1, x2, y2, color, lw, dash, cap) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = color; ctx.lineWidth = lw || 1.5;
      ctx.lineCap = cap || 'round'; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
    };
    /* 折线 / 平滑路径：pts = [[x,y],...] */
    pen.path = function (pts, close, fill, stroke, lw, smooth, dash) {
      if (smooth === false) {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        if (close) ctx.closePath();
      } else {
        smoothPath(ctx, pts, close);
      }
      paint(fill, stroke, lw, dash);
    };
    /* 粗管：外描边 + 内填充，用来画血管、肠管、气管 */
    pen.tube = function (pts, w, outer, inner, smooth) {
      pen.path(pts, false, null, outer, w, smooth !== false);
      pen.path(pts, false, null, inner, Math.max(1, w - 2.6), smooth !== false);
    };
    pen.arrow = function (x1, y1, x2, y2, color, lw, head, dash) {
      var a = Math.atan2(y2 - y1, x2 - x1), hs = head || 9;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = color; ctx.lineWidth = lw || 2; ctx.lineCap = 'round';
      ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - hs * Math.cos(a - 0.42), y2 - hs * Math.sin(a - 0.42));
      ctx.lineTo(x2 - hs * Math.cos(a + 0.42), y2 - hs * Math.sin(a + 0.42));
      ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    };
    pen.dot = function (x, y, r, color) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    };
    pen.text = function (str, x, y, o) {
      o = o || {};
      ctx.font = (o.italic ? 'italic ' : '') + (o.weight || 600) + ' ' + (o.size || 14) + 'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
      ctx.textAlign = o.align || 'left';
      ctx.textBaseline = o.baseline || 'middle';
      if (o.halo) {
        ctx.lineWidth = o.haloW || 4; ctx.strokeStyle = o.halo; ctx.lineJoin = 'round';
        ctx.strokeText(str, x, y);
      }
      ctx.fillStyle = o.color || '#334155';
      ctx.fillText(str, x, y);
      return ctx.measureText(str).width;
    };
    pen.measure = function (str, size, weight) {
      ctx.font = (weight || 600) + ' ' + (size || 14) + 'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';
      return ctx.measureText(str).width;
    };
    /* 胶囊标签（返回尺寸） */
    pen.tag = function (str, x, y, o) {
      o = o || {};
      var size = o.size || 13, padX = o.padX === undefined ? 9 : o.padX, padY = o.padY === undefined ? 5 : o.padY;
      var w = pen.measure(str, size, o.weight || 600) + padX * 2;
      var h = size + padY * 2;
      var bx = x, by = y;
      if (o.align === 'center') { bx = x - w / 2; }
      else if (o.align === 'right') { bx = x - w; }
      by = y - h / 2;
      pen.rr(bx, by, w, h, h / 2, o.fill || 'rgba(255,255,255,0.92)', o.stroke || o.color || 'rgba(100,116,139,0.35)', 1);
      pen.text(str, bx + w / 2, by + h / 2 + 0.5, { size: size, weight: o.weight || 600, color: o.color || '#334155', align: 'center' });
      return { x: bx, y: by, w: w, h: h, cx: bx + w / 2, cy: by + h / 2 };
    };
    /* 引线标注：anchor 指向结构，tag 落在 (tx,ty)；side = 'l' | 'r' | 'c' 决定标签对齐 */
    pen.callout = function (str, ax, ay, tx, ty, o) {
      o = o || {};
      var side = o.side || (tx >= ax ? 'r' : 'l');
      var color = o.color || '#475569';
      pen.line(ax, ay, tx, ty, o.lineColor || 'rgba(100,116,139,0.75)', o.lw || 1.2);
      pen.circ(ax, ay, o.dotR || 2.6, o.dotColor || color);
      pen.circ(ax, ay, (o.dotR || 2.6) + 1.6, null, o.dotRing || 'rgba(255,255,255,0.85)', 1.4);
      return pen.tag(str, tx, ty, { align: side === 'r' ? 'left' : (side === 'l' ? 'right' : 'center'),
        size: o.size || 12.5, color: color, fill: o.fill, stroke: o.stroke, weight: o.weight || 600 });
    };
    pen.pill = pen.tag;
    return pen;
  }

  /* ---- 场景 ---- */
  function scene(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var pen = makePen(ctx);
    var view = { x: W / 2, y: H / 2, z: 1 };
    var target = { x: W / 2, y: H / 2, z: 1 };
    var st = { cssW: 0, cssH: 0, dpr: 1, k: 1 };
    var ptrs = {}, dragging = false, moved = 0, pinch = null, lastDown = null;
    var api = { pen: pen, ctx: ctx, W: W, H: H, index: 0 };

    function resize() {
      var r = canvas.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      st.cssW = r.width; st.cssH = r.height;
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * st.dpr);
      canvas.height = Math.round(r.height * st.dpr);
    }
    function baseScale() { return Math.min(st.cssW / W, st.cssH / H); }
    api.toWorld = function (px, py) {
      var k = baseScale() * view.z;
      return [view.x + (px - st.cssW / 2) / k, view.y + (py - st.cssH / 2) / k];
    };
    api.toScreen = function (wx, wy) {
      var k = baseScale() * view.z;
      return [st.cssW / 2 + (wx - view.x) * k, st.cssH / 2 + (wy - view.y) * k];
    };
    api.resetView = function () { target.x = W / 2; target.y = H / 2; target.z = 1; view.x = W / 2; view.y = H / 2; view.z = 1; };
    api.zoom = function (z, wx, wy) {
      z = Math.max(0.5, Math.min(3.2, z));
      if (wx === undefined) { target.z = z; return; }
      var k = baseScale() * target.z;
      target.x = wx + (target.x - wx) / 1;
      target.z = z;
    };
    api.scaleNow = function () { return baseScale() * view.z; };

    /* 坐标换算（供页面按画布像素换算用） */
    api.fit = function (k) { api.resetView(); view.z = target.z = k || 1; };

    /* ---- 指针交互 ---- */
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', function (e) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      ptrs[e.pointerId] = { x: e.offsetX, y: e.offsetY };
      var ids = Object.keys(ptrs);
      moved = 0; dragging = true;
      if (ids.length === 2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: target.z, wx: 0, wy: 0 };
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        var w0 = api.toWorld(mx, my); pinch.wx = w0[0]; pinch.wy = w0[1];
      } else if (ids.length === 1) {
        lastDown = { x: e.offsetX, y: e.offsetY, t: Date.now() };
      }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return;
      var prev = ptrs[e.pointerId];
      var dx = e.offsetX - prev.x, dy = e.offsetY - prev.y;
      ptrs[e.pointerId] = { x: e.offsetX, y: e.offsetY };
      var ids = Object.keys(ptrs);
      if (ids.length === 2 && pinch) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch.d > 4) {
          var z = Math.max(0.6, Math.min(3.2, pinch.z * (d / pinch.d)));
          target.z = z; view.z = z;
          var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          var k = baseScale() * z;
          view.x = target.x = pinch.wx - (mx - st.cssW / 2) / k;
          view.y = target.y = pinch.wy - (my - st.cssH / 2) / k;
        }
        moved += 10;
      } else if (ids.length === 1) {
        var k2 = baseScale() * view.z;
        if (Math.abs(dx) + Math.abs(dy) > 0) moved += Math.abs(dx) + Math.abs(dy);
        if (moved > 5 && target.z > 1.001) {
          view.x -= dx / k2; view.y -= dy / k2;
          target.x = view.x; target.y = view.y;
        }
        if (st.cssW) {
          /* 限制画面不被拖出视野 */
          view.x = Math.max(-W * 0.35, Math.min(W * 1.35, view.x));
          view.y = Math.max(-H * 0.35, Math.min(H * 1.35, view.y));
          target.x = view.x; target.y = view.y;
        }
      }
    });
    function endPointer(e) {
      delete ptrs[e.pointerId];
      if (Object.keys(ptrs).length < 2) pinch = null;
      if (Object.keys(ptrs).length === 0) {
        dragging = false;
        if (moved <= 5 && lastDown && e.type === 'pointerup') {
          var w = api.toWorld(e.offsetX, e.offsetY);
          if (opts.onPick) { try { opts.onPick(w[0], w[1]); } catch (err) { if (window.console) console.error(err); } }
        }
      }
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('wheel', function (e) {
      if (!opts.zoomable) return;
      e.preventDefault();
      var w = api.toWorld(e.offsetX, e.offsetY);
      var z = Math.max(0.7, Math.min(2.6, target.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
      target.z = z; view.z = z;
      var k = baseScale() * z;
      view.x = target.x = w[0] - (e.offsetX - st.cssW / 2) / k;
      view.y = target.y = w[1] - (e.offsetY - st.cssH / 2) / k;
    }, { passive: false });

    /* ---- 循环 ---- */
    var last = 0, started = false;
    function frame(now) {
      requestAnimationFrame(frame);
      if (!st.cssW) resize();
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      /* 视图平滑回弹（仅在未拖动时） */
      if (!dragging) {
        view.x += (target.x - view.x) * 0.22;
        view.y += (target.y - view.y) * 0.22;
      }
      view.z += (target.z - view.z) * 0.22;
      if (opts.update) { try { opts.update(dt, now / 1000); } catch (err) { if (window.console) console.error(err); } }
      render();
      api.drawOnce = render;
    }
    function render() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var k = baseScale() * view.z * st.dpr;
      ctx.setTransform(k, 0, 0, k,
        st.dpr * (st.cssW / 2 - view.x * baseScale() * view.z),
        st.dpr * (st.cssH / 2 - view.y * baseScale() * view.z));
      pen.opts = opts;
      if (opts.render) opts.render(pen, api);
    }
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { resize(); }).observe(canvas); } catch (e) {}
    }
    window.addEventListener('resize', resize);
    api.start = function () {
      resize();
      if (!started) { started = true; requestAnimationFrame(frame); }
    };
    api.redraw = function () { if (started) render(); };
    api.canvas = canvas;
    return api;
  }

  window.IJBio = { W: W, H: H, scene: scene, makePen: makePen };
})();
