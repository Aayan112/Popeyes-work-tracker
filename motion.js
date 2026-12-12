/* Motion layer: springs, gestures, press feedback.
   No dependencies. Loaded after app.js. Honors prefers-reduced-motion.
   Spring model (Apple): response = period of the undamped spring in seconds,
   damping = damping ratio (1 = critically damped, <1 overshoots).          */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var reduced = function () { return RM.matches; };

  /* ---------- spring solver (semi-implicit Euler, fixed substeps) ---------- */
  function spring(o) {
    var w = 2 * Math.PI / (o.response || 0.35), k = w * w;
    var c = 2 * (o.damping == null ? 1 : o.damping) * w;
    var x = o.from, v = o.velocity || 0, to = o.to, raf = 0, last = 0, live = true, eps = o.eps || 0.25;
    function end(cb) { live = false; cancelAnimationFrame(raf); if (cb && o.onDone) o.onDone(); }
    function step(t) {
      if (!live) return;
      if (!last) last = t;
      var dt = Math.min((t - last) / 1000, 0.064), n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, i;
      last = t;
      for (i = 0; i < n; i++) { v += (-k * (x - to) - c * v) * h; x += v * h; }
      if (Math.abs(x - to) < eps && Math.abs(v) < eps * 10) { x = to; o.onUpdate(x); end(true); return; }
      o.onUpdate(x);
      raf = requestAnimationFrame(step);
    }
    if (reduced()) { o.onUpdate(to); if (o.onDone) o.onDone(); return { stop: function () { } }; }
    raf = requestAnimationFrame(step);
    return { stop: function () { if (live) end(false); } };
  }
  /* where a flick will come to rest (Apple's deceleration projection), px */
  function project(v, rate) { rate = rate || 0.998; return (v / 1000) * rate / (1 - rate); }
  /* progressive resistance past an edge */
  function rubber(over, dim, c) { c = c || 0.55; return (over * dim * c) / (dim + c * Math.abs(over)); }
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }

  /* short pointer history -> velocity in px/s */
  function Tracker() { this.p = []; }
  Tracker.prototype.add = function (x, y) {
    var t = performance.now(); this.p.push({ t: t, x: x, y: y });
    while (this.p.length > 2 && t - this.p[0].t > 100) this.p.shift();
  };
  Tracker.prototype.v = function () {
    var p = this.p, a = p[0], b = p[p.length - 1];
    if (!a || a === b || b.t === a.t) return { x: 0, y: 0 };
    var dt = (b.t - a.t) / 1000; return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt };
  };

  /* live on-screen translate of an element (works mid-transition) */
  function liveT(el) {
    var m = getComputedStyle(el).transform;
    if (!m || m === 'none') return { x: 0, y: 0 };
    var q = m.match(/matrix\(([^)]+)\)/); if (!q) return { x: 0, y: 0 };
    var a = q[1].split(','); return { x: +a[4] || 0, y: +a[5] || 0 };
  }

  /* ---------- iOS needs a touch listener for :active to fire ---------- */
  document.addEventListener('touchstart', function () { }, { passive: true });

  /* ---------- bottom sheets (custom select + date picker) ---------- */
  function enterSheet(ov) {
    var sh = ov.querySelector('.cs-sheet'); if (!sh) return;
    void ov.offsetWidth; ov.classList.add('in');
    var list = sh.querySelector('.cs-list');
    var scrolls = function () { return list && list.scrollHeight > list.clientHeight + 1; };
    var d = null, moved = false, trk;
    sh.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    sh.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      var handle = e.target.closest('.cs-grab,.cs-title');
      if (!handle && e.target.closest('.cs-list') && scrolls()) return;   // let the list scroll
      if (e.target.closest('input,textarea')) return;
      if (ov._anim) ov._anim.stop();
      var t = liveT(sh);
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, ty: t.y, on: false };
      trk = new Tracker(); trk.add(e.clientX, e.clientY);
    });
    sh.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(dx)) { if (Math.abs(dx) > 12) d = null; return; }
        d.on = true; moved = true; sh.classList.add('dragging'); ov.style.transition = 'none';
        try { sh.setPointerCapture(e.pointerId); } catch (x) { }
      }
      trk.add(e.clientX, e.clientY);
      var ty = d.ty + dy, H = sh.offsetHeight;
      if (ty < 0) ty = -rubber(-ty, H);
      sh.style.transform = 'translateY(' + ty + 'px)';
      ov.style.opacity = String(1 - clamp(ty / H, 0, 1) * 0.9);
    });
    function up(e) {
      if (!d || e.pointerId !== d.id) return;
      var was = d; d = null; if (!was.on) return;
      var H = sh.offsetHeight, ty = liveT(sh).y, v = trk.v().y;
      ov._vel = v;
      if (ty + project(v) > H * 0.5) { ov.click(); }                     // app's own close() -> leave()
      else {
        ov.style.transition = ''; ov.style.opacity = '';
        ov._anim = spring({
          from: ty, to: 0, velocity: v, response: 0.3, damping: Math.abs(v) > 300 ? 0.8 : 1,
          onUpdate: function (y) { sh.style.transform = 'translateY(' + y + 'px)'; },
          onDone: function () { sh.style.transform = ''; sh.classList.remove('dragging'); }
        });
      }
      setTimeout(function () { moved = false; }, 0);
    }
    sh.addEventListener('pointerup', up); sh.addEventListener('pointercancel', up);
    // vertical drags must not be eaten by the browser where the sheet cannot scroll
    requestAnimationFrame(function () { if (!scrolls()) sh.style.touchAction = 'none'; });
  }
  function leaveSheet(ov) {
    if (!ov || ov._leaving) return; ov._leaving = true;
    ov.style.pointerEvents = 'none';
    var sh = ov.querySelector('.cs-sheet');
    if (!sh || reduced()) {
      ov.style.transition = 'opacity .18s'; ov.style.opacity = '0';
      setTimeout(function () { ov.remove(); }, 200); return;
    }
    if (ov._anim) ov._anim.stop();
    sh.classList.add('dragging'); ov.style.transition = 'opacity .22s'; ov.style.opacity = '0';
    var H = sh.offsetHeight + 40;
    ov._anim = spring({
      from: liveT(sh).y, to: H, velocity: ov._vel || 0, response: 0.35, damping: 1, eps: 3,
      onUpdate: function (y) { sh.style.transform = 'translateY(' + y + 'px)'; },
      onDone: function () { ov.remove(); }
    });
    setTimeout(function () { if (ov.parentNode) ov.remove(); }, 900);   // safety
  }
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.classList.contains('cs-ov')) enterSheet(n); });
    });
  }).observe(document.body, { childList: true });
  window.WTM = { leave: leaveSheet, spring: spring, project: project, rubber: rubber };

  /* ---------- full-screen detail pages: left-edge swipe back ---------- */
  function backSwipe(el, close) {
    if (!el) return;
    var d = null, trk, under = $('t2');
    el.style.touchAction = 'pan-y';
    function paint(p, W) {
      el.style.transform = 'translateX(' + (p * W) + 'px)';
      if (under) {
        under.style.transform = 'translateX(' + (-26 * (1 - p)) + 'px) scale(' + (0.985 + 0.015 * p) + ')';
        under.style.opacity = String(0.4 + 0.6 * p);
      }
    }
    function clear() {
      el.style.transform = ''; el.classList.remove('dragging');
      if (under) { under.style.transform = ''; under.style.opacity = ''; under.style.transition = ''; }
    }
    el.addEventListener('pointerdown', function (e) {
      if (!el.classList.contains('shown') || e.clientX > 32) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (el._anim) el._anim.stop();
      var W = el.offsetWidth;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, p: liveT(el).x / W, W: W, on: false };
      trk = new Tracker(); trk.add(e.clientX, e.clientY);
    });
    el.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 12) d = null; return; }
        d.on = true; el.classList.add('dragging'); if (under) under.style.transition = 'none';
        try { el.setPointerCapture(e.pointerId); } catch (x) { }
      }
      trk.add(e.clientX, e.clientY);
      var px = d.p * d.W + dx; if (px < 0) px = -rubber(-px, d.W);
      paint(px / d.W, d.W);
    });
    function up(e) {
      if (!d || e.pointerId !== d.id) return;
      var was = d; d = null; if (!was.on) return;
      var W = was.W, x = liveT(el).x, v = trk.v().x, closing = x + project(v) > W * 0.5;
      if (closing) close();                       // app state flips immediately; we finish the motion
      el._anim = spring({
        from: x, to: closing ? W : 0, velocity: v, response: closing ? 0.35 : 0.3, damping: !closing && Math.abs(v) > 300 ? 0.8 : 1, eps: closing ? 3 : 0.25,
        onUpdate: function (px) { paint(px / W, W); },
        onDone: clear
      });
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  backSwipe($('codet'), function () { window.closeCo(); });
  backSwipe($('m13d'), function () { window.closeM13(); });

  /* ---------- toast: swipe down to dismiss ---------- */
  (function () {
    var t = $('toast'); if (!t) return;
    t.style.touchAction = 'none';
    var d = null, trk;
    t.addEventListener('pointerdown', function (e) {
      if (!t.classList.contains('show')) return;
      d = { id: e.pointerId, y: e.clientY, on: false }; trk = new Tracker(); trk.add(e.clientX, e.clientY);
      try { t.setPointerCapture(e.pointerId); } catch (x) { }
    });
    t.addEventListener('pointermove', function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dy = e.clientY - d.y; if (!d.on && Math.abs(dy) < 6) return;
      d.on = true; trk.add(e.clientX, e.clientY); t.style.transition = 'none';
      t.style.transform = 'translate(-50%,' + (dy > 0 ? dy : -rubber(-dy, 120)) + 'px)';
    });
    function up(e) {
      if (!d || e.pointerId !== d.id) return;
      var was = d; d = null; if (!was.on) return;
      var dy = e.clientY - was.y, v = trk.v().y;
      t.style.transition = '';
      if (dy + project(v) > 60) t.classList.remove('show');   // CSS spring carries it away from where it is
      t.style.transform = '';
    }
    t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
  })();

  /* ---------- tab bar: indicator slides on a spring ---------- */
  (function () {
    var bar = $('tb'); if (!bar) return;
    function idx() { var b = bar.querySelector('button.on'); return b ? [].indexOf.call(bar.querySelectorAll('button'), b) : 0; }
    function set() { bar.style.setProperty('--ti', idx()); }
    bar.style.transition = 'none'; set(); void bar.offsetWidth; bar.style.transition = '';
    var inner = window.tab;
    if (typeof inner === 'function') window.tab = function () { var r = inner.apply(this, arguments); set(); return r; };
  })();

  /* ---------- accordions: animated height, interruptible ---------- */
  document.querySelectorAll('details.fold').forEach(function (d) {
    var s = d.querySelector('summary'), anim = null;
    s.addEventListener('click', function (e) {
      if (reduced() || !d.animate) return;
      e.preventDefault();
      var from = d.getBoundingClientRect().height, opening = !d.open;
      if (anim) { anim.cancel(); anim = null; }
      d.style.overflow = 'hidden';
      var to;
      if (opening) { d.open = true; to = d.scrollHeight; }
      else { to = s.getBoundingClientRect().height + 2 * parseFloat(getComputedStyle(d).paddingTop || 0); }
      d.style.height = from + 'px';
      var ease = getComputedStyle(document.documentElement).getPropertyValue('--ease-snappy').trim() || 'cubic-bezier(.32,.72,0,1)';
      anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 350, easing: ease });
      var fin = function () { if (!opening) { d.open = false; d.dispatchEvent(new Event('toggle')); } d.style.height = ''; d.style.overflow = ''; anim = null; };
      anim.onfinish = fin; anim.oncancel = function () { d.style.height = ''; d.style.overflow = ''; };
    });
  });

  /* ---------- checklist reorder: row follows the finger, neighbours spring ---------- */
  (function () {
    var cl = $('cl'); if (!cl || typeof dStart !== 'function') return;
    var ease = function () { return getComputedStyle(document.documentElement).getPropertyValue('--ease-snappy').trim() || 'cubic-bezier(.32,.72,0,1)'; };
    var inner = window.dStart;
    window.dStart = function (e) {
      inner.call(this, e);
      var row = e.currentTarget && e.currentTarget.closest ? e.currentTarget.closest('.ck') : null;
      if (!row) return;
      var r0 = row.getBoundingClientRect(), grab = e.clientY - r0.top, tops = new Map();
      function snap() { [].forEach.call(cl.children, function (r) { if (r !== row) tops.set(r, r.getBoundingClientRect().top - (r._ty || 0)); }); }
      snap();
      function mv(ev) {
        row.style.transform = 'none';
        var nat = row.getBoundingClientRect().top;
        row.style.transform = 'translateY(' + (ev.clientY - grab - nat) + 'px) scale(1.02)';
        if (reduced()) return;
        [].forEach.call(cl.children, function (r) {
          if (r === row) return;
          var nt = r.getBoundingClientRect().top, ot = tops.get(r);
          if (ot != null && Math.abs(ot - nt) > 1 && r.animate) {
            r.animate([{ transform: 'translateY(' + (ot - nt) + 'px)' }, { transform: 'none' }], { duration: 350, easing: ease() });
          }
          tops.set(r, nt);
        });
      }
      function end() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
      mv(e);
    };
  })();
})();
