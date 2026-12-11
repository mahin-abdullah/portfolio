(function () {
  'use strict';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* Greeting: types each hello, then erases it */
  var GREETINGS = ['Hi!', 'হ্যালো!', 'Salut!', 'Hallo!', 'Guten Tag!', 'Tere!'];
var BN = 'হ্যাল';
var SEQ = [
  ['H', 150], ['Hi', 200], ['Hi!', 1500], ['Hi', 70], ['H', 70], ['', 450],
  ['হ', 170], ['হ্য', 170], ['হ্যা', 170], [BN, 170], [BN + 'া', 700], [BN, 260], [BN + 'ো', 220], [BN + 'ো!', 1500], [BN + 'ো', 70], [BN, 70], ['হ্যা', 70], ['হ', 70], ['', 450],
  ['S', 150], ['Sa', 150], ['Sal', 700], ['Salu', 150], ['Salut', 200], ['Salut!', 1500], ['Salut', 60], ['Salu', 60], ['Sal', 60], ['Sa', 60], ['S', 60], ['', 450],
  ['H', 150], ['Ha', 150], ['Hal', 150], ['Hall', 150], ['Hallo', 200], ['Hallo!', 1500], ['Hallo', 60], ['Hall', 60], ['Hal', 60], ['Ha', 60], ['H', 60], ['', 450],
  ['G', 140], ['Gu', 140], ['Gut', 650], ['Gute', 140], ['Guten', 140], ['Guten ', 140], ['Guten T', 140], ['Guten Ta', 140], ['Guten Tag', 200], ['Guten Tag!', 1500], ['Guten Tag', 55], ['Guten Ta', 55], ['Guten T', 55], ['Guten ', 55], ['Guten', 55], ['Gute', 55], ['Gut', 55], ['Gu', 55], ['G', 55], ['', 450],
  ['T', 140], ['Te', 140], ['Ter', 650], ['Tere', 200], ['Tere!', 1500], ['Tere', 55], ['Ter', 55], ['Te', 55], ['T', 55], ['', 450]
];
  var greet = document.getElementById('greet');
  var si = 0, gi = 0;
  function cycle() {
    if (reduce) {
      greet.textContent = GREETINGS[gi];
      gi = (gi + 1) % GREETINGS.length;
      setTimeout(cycle, 2000);
      return;
    }
    var step = SEQ[si];
    greet.textContent = step[0];
    si = (si + 1) % SEQ.length;
    setTimeout(cycle, step[1]);
  }
  cycle();

  /* Interests: specific interests orbit each nucleus clockwise, labels stay upright */
  var SPEED = 3; /* degrees per second: one turn every two minutes */
  var orbits = [].map.call(document.querySelectorAll('svg[data-orbit]'), function (svg) {
    var o = { g: svg.querySelector('.orb'), hover: false, labs: [] };
    o.labs = [].map.call(svg.querySelectorAll('.lab'), function (el) {
      var d = el.dataset;
      return { el: el, c: d.c === '1', x: +d.x, y: +d.y, px: +d.px, py: +d.py, w: +d.w, h: +d.h, cx: 0, cy: 0 };
    });
    return o;
  });
  function measure() {
    orbits.forEach(function (o) {
      o.labs.forEach(function (l) {
        try {
          var b = l.el.querySelector('text').getBBox();
          if (b.width) { l.w = b.width; l.h = b.height; l.cx = b.x + b.width / 2; l.cy = b.y + b.height / 2; }
        } catch (e) {}
      });
    });
  }
  function place(o, deg) {
    var r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    o.g.setAttribute('transform', 'rotate(' + deg.toFixed(3) + ')');
    o.labs.forEach(function (l) {
      var nx = l.x * c - l.y * s, ny = l.x * s + l.y * c;
      var qx = l.px * c - l.py * s, qy = l.px * s + l.py * c;
      var ux = nx - qx, uy = ny - qy, L = Math.hypot(ux, uy) || 1;
      ux /= L; uy /= L;
      var dd = l.c ? 0 : 14 + Math.abs(ux) * l.w / 2 + Math.abs(uy) * l.h / 2;
      l.el.setAttribute('transform', 'translate(' + (nx + ux * dd - l.cx).toFixed(1) + ' ' + (ny + uy * dd - l.cy).toFixed(1) + ')');
    });
  }
  orbits.forEach(function (o) { o.deg = 0; });
  var orbitVisible = false, orbitStarted = false, orbitRaf = 0, lastT = 0;
  function spin(t) {
    var dt = lastT ? Math.min((t - lastT) / 1000, 0.1) : 0;
    lastT = t;
    orbits.forEach(function (o) {
      if (!o.hover) { o.deg = (o.deg + SPEED * dt) % 360; place(o, o.deg); }
    });
    orbitRaf = orbitVisible ? requestAnimationFrame(spin) : 0;
    if (!orbitRaf) lastT = 0;
  }
  function relayout() { measure(); orbits.forEach(function (o) { place(o, o.deg); }); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout); else relayout();

  /* Interests: draw the branches when the section scrolls into view */
  var tree = document.getElementById('tree');
  if (reduce || !('IntersectionObserver' in window)) {
    tree.classList.add('on');
  } else {
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !tree.classList.contains('on')) {
          tree.classList.add('on');
          setTimeout(function () { orbitStarted = true; if (orbitVisible && !orbitRaf) orbitRaf = requestAnimationFrame(spin); }, 2500);
        }
        orbitVisible = en.isIntersecting;
        if (orbitVisible && orbitStarted && !orbitRaf) orbitRaf = requestAnimationFrame(spin);
      });
    }, { threshold: 0 });
    tio.observe(tree);
  }

  /* Globe: dotted land, Dhaka to Leuven, Münster and Tallinn route; pauses when off-screen */
  var LAND = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj/z////3EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/++f///wcAAPADgAEAAOADAAAAAAAAAAAAAAAg3N4f/v///wcAAB8AAAAAAAA4AAAAAAAAAAAAAAADAOAH/P///wcAAA4AAAAAAAAwAAAAAAAAAAAAAAC8cQwBAP///wcAAAAAAIAHAMD/DwDwAAAAAAAAAOAAAAAAAPz//wMAAAAAAGAAAPz/AQAAAAAAAAAAAOBdc/MDAPj//wEAAAAAABjAwP///z9gAAAAA4AAAED8A/P/AOD//wEAAAAAADjg/v///z//HwCAAPj/A0/8X4PwB/D//wAAAOA/AADh/v///////wM+A/7///8Pw56BB+D/DwAAAPz/Y+zf/f//////////N/D///////+Bf/D/AQAAAP7/x////v//////////GP7//////7/wJ+AfAH4AAD9++P//////////////AOD//////88GH8AfAAwAwJ////////////////9/APz//////wNxDIAPAAAA8M///////////////98/APzf/////wHwAwAGAAAA+M///////////////+ADAPAB+P///wHwMwAAAAAA8A//////////////ZBgAAIACgP///wPgfwAAAAAQAAf///////////8fAA4AACAAAP///z/gfwAAAAAwYMf///////////8PAB8AAAQAAP7////5/wMAAABoQOj///////////8DAA8AAAAAgPz////5/wcAAADs+P////////////9/AAcAAAAAAPj////7/wMAAADg+f////////////9/AAEAAAAAAPj/////zwAAAAAw/v////////////+/AAAAAAAAAPD/////Gw4AAACg//////////////8fAAAAAAAAAOD/////HxAAAADA//////////////8fAAAAAAAAAOD//////wAAAACA//9P/vj///////8PAAAAAAAAAOD/////EwAAAACA//wHfPz////////HAAAAAAAAAOD/////AQAAAAD8g/EH8Pj////////gAAAAAAAAAOD/////AAAAAAD8Aebn+fH//////z8AAAAAAAAAAOD///9/AAAAAAD8AGT8//H//////xpgAAAAAAAAAMD///8/AAAAAAD8AMT8//H/////fzggAAAAAAAAAID///8fAAAAAABwdAD8/////////zE4AAAAAAAAAID///8fAAAAAACwfwBD/////////zA/AAAAAAAAAAD+//8PAAAAAAD4fwAA/////////wAHAAAAAAAAAAD8//8DAAAAAAD8/2OA/////////4EAAAAAAAAAAADo//8DAAAAAAD8/+///////////wEAAAAAAAAAAADo/wkCAAAAAAD+//////z//////wEAAAAAAAAAAADYfwACAAAAAID///8///n//////wEAAAAAAAAAAACgfwAWAAAAAMD///9//+H//////wAAAAAAAAAAAAAgfwAAAAAAAMD///9//jPg////fwAAAAAAAAAAAAAAfgAAAAAAAOD//////H/A////PwEAAAAAAAAAAAAAfAAIAAAAAOD//////f/A/+f/BwAAAAAAAAAAAAAAfDBwAAAAAOD/////+X8A/sN/AAAAAAAAAAAAAAAA+DgAAwAAAOD/////+T8A/oB/AwAAAAAAAAAAAAAA4B8AAAAAAOD/////8x8AfoB/AAMAAAAAAAAAAAAAgPwAAAAAAOD/////8wcAPoD+AAEAAAAAAAAAAAAAAPgBAAAAAOD/////7wEAHAD+AQEAAAAAAAAAAAAAAMAAAAAAAOD/////PwAAHAD8AQQAAAAAAAAAAAAAAICAAgAAAMD/////HwMAGADgAAoAAAAAAAAAAAAAAADBfgAAAID//////wMAGABAAAAAAAAAAAAAAAAAAADy/wAAAID//////wEAIAAGAAwAAAAAAAAAAAAAAADw/wEAAAD//////wEAIAAIAAgAAAAAAAAAAAAAAADw/x8AAAD8+P///wAAAAAZYAAAAAAAAAAAAAAAAADg/z8AAAAAwP///wAAAAAbMAAAAAAAAAAAAAAAAADw/z8AAAAAwP//fwAAAAAWfAAAAAAAAAAAAAAAAAD4/38AAAAAwP//HwAAAAAcficAAAAAAAAAAAAAAAD8//8BAAAAwP//DwAAAAAYPiABAAAAAAAAAAAAAAD8//8DAAAAwP//BwAAAAA4vgEaAAAAAAAAAAAAAAD8//8/AAAAgP//BwAAAABwEBL+AAAAAAAAAAAAAAD8////AAAAAP//AwAAAABgAADwAQAAAAAAAAAAAAD8////AQAAAP//AwAAAADABADyAwEAAAAAAAAAAAD4////AQAAAP7/AwAAAAAAHADwBgQAAAAAAAAAAADw////AAAAAP7/BwAAAAAAAAQADAAAAAAAAAAAAADw//9/AAAAAP7/BwAAAAAAAAAAAAAAAAAAAAAAAADg//9/AAAAAP7/BwAAAAAAAICHAAAAAAAAAAAAAADg//8/AAAAAP//BwEAAAAAANDHAAAAAAAAAAAAAADA//8/AAAAAP//hwMAAAAAAPjHAQAAAAAAAAAAAAAA//8/AAAAAP//4QEAAAAAAPzfAQAAAAAAAAAAAAAA/v8/AAAAAP//4AEAAAAAAP7/AwAAAAAAAAAAAAAA/v8fAAAAAP5/wAAAAAAAgP//ByAAAAAAAAAAAAAA/v8fAAAAAP7/4AAAAAAA4P//D0AAAAAAAAAAAAAA/v8HAAAAAPz/4AAAAAAA8P//HwAAAAAAAAAAAAAA/v8AAAAAAPx/YAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/38AAAAAAPgfAAAAAAAA4P//PwAAAAAAAAAAAAAA/z8AAAAAAPAPAAAAAAAA4P//PwAAAAAAAAAAAAAA/x8AAAAAAPAHAAAAAAAA4B/+PwAAAAAAAAAAAAAA/w8AAAAAAPABAAAAAAAA4Af0HwAAAAAAAAAAAAAA/wMAAAAAAAAAAAAAAAAAAADwDwAIAAAAAAAAAACA/wMAAAAAAAAAAAAAAAAAAADgDwAQAAAAAAAAAACA/wEAAAAAAAAAAAAAAAAAAADAAgBwAAAAAAAAAACAfwAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABgAQAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABgAMAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAIADAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAgwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAAADwAAAR4Pv4HAAAAAAAAAAAAAAAACAAAAAAAAAAA4P8/4P//////BwAAAAAAAAAAAAAAPwAAAAAAAADg//8//P///////wMAAAAAAAAAAACAewAAAADI/v////8///////////8BAAAAAAAAABAAeAAAAID///////////////////8DAAAAAAAe4P//fwAAAMD//////////////////38AAADA////////BwAAAPz//////////////////x8AAEDz//////8/AAAA8P///////////////////x8AABj///////8PAIAH/////////////////////38AAADA//////8/gPAD4P///////////////////wcAAAD+////////P4Dx/////////////////////w8AAAD8//////////////////////////////////8A/wMA/v//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////";
  var self = { canvas: document.getElementById('globe'), raf: 0, visible: true, frame: null };
  function start() {
    var D = Math.PI / 180;
    var bin = atob(LAND), W = 240, H = 120, STEP = 1.5, pts = [];
    for (var j = 0; j < H; j++) {
      for (var i = 0; i < W; i++) {
        var k = j * W + i;
        if (bin.charCodeAt(k >> 3) & (1 << (k & 7))) pts.push([(-180 + STEP / 2 + i * STEP) * D, (90 - STEP / 2 - j * STEP) * D]);
      }
    }
    var dhaka = [90.41 * D, 23.81 * D], leuven = [4.70 * D, 50.88 * D];
    var munster = [7.63 * D, 51.96 * D], tallinn = [24.75 * D, 59.44 * D];
    function vec(p) { return [Math.cos(p[1]) * Math.cos(p[0]), Math.cos(p[1]) * Math.sin(p[0]), Math.sin(p[1])]; }
    /* Route Dhaka -> Leuven -> Munster -> Tallinn; dur = seconds the arrow spends on each leg */
    function leg(p, q, dur) {
      var a = vec(p), b = vec(q), om = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
      return { dur: dur, lift: Math.min(0.14, om * 0.12), at: function (t) {
        var s1 = Math.sin((1 - t) * om) / Math.sin(om), s2 = Math.sin(t * om) / Math.sin(om);
        var x = s1 * a[0] + s2 * b[0], y = s1 * a[1] + s2 * b[1], z = s1 * a[2] + s2 * b[2];
        return [Math.atan2(y, x), Math.asin(z)];
      } };
    }
    var legs = [leg(dhaka, leuven, 2.4), leg(leuven, munster, 0.9), leg(munster, tallinn, 1.6)];
    var ROUTE = 2.4 + 0.9 + 1.6, CYCLE = 9;
    var t0 = performance.now();
    function frame(now) {
      var c = self.canvas;
      if (!c || !self.visible) { self.raf = 0; return; }
      var dpr = window.devicePixelRatio || 1, size = c.clientWidth || 480;
      if (c.width !== Math.round(size * dpr)) { c.width = Math.round(size * dpr); c.height = Math.round(size * dpr); }
      var ctx = c.getContext('2d'), S = c.width, cx = S / 2, cy = S / 2 + S * 0.02, R = S * 0.46;
      var t = reduce ? 1e9 : now - t0;
      var l0 = (48 + (reduce ? 0 : 12 * Math.sin(t / 4000))) * D, p0 = 30 * D;
      var sp0 = Math.sin(p0), cp0 = Math.cos(p0);
      function proj(p, h) {
        var cl = Math.cos(p[0] - l0), cp = Math.cos(p[1]), sp = Math.sin(p[1]), k = R * (1 + (h || 0));
        return { x: cx + k * cp * Math.sin(p[0] - l0), y: cy - k * (cp0 * sp - sp0 * cp * cl), z: sp0 * sp + cp0 * cp * cl };
      }
      ctx.clearRect(0, 0, S, S);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.fill();
      ctx.lineWidth = 1.2 * dpr; ctx.strokeStyle = '#000000'; ctx.stroke();
      var ds = Math.max(1.2, R / 210) * dpr;
      ctx.fillStyle = '#000000';
      for (var n = 0; n < pts.length; n++) {
        var q = proj(pts[n]);
        if (q.z <= 0.02) continue;
        ctx.globalAlpha = 0.15 + 0.7 * q.z;
        ctx.fillRect(q.x - ds / 2, q.y - ds / 2, ds, ds);
      }
      ctx.globalAlpha = 1;
      /* how far along the route the arrow is, in seconds, with a gentle ease on each leg */
      var el = reduce ? ROUTE : Math.min(ROUTE, (t / 1000) % CYCLE);
      ctx.strokeStyle = '#006A4E'; ctx.lineWidth = 2.6 * dpr; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var last = null, prev = null, acc = 0;
      for (var g = 0; g < legs.length; g++) {
        var L = legs[g];
        if (el <= acc) break;
        var f = Math.min(1, (el - acc) / L.dur);
        var e = 1 - Math.pow(1 - f, 3), steps = Math.max(12, Math.round(48 * L.dur / 2.4));
        ctx.beginPath();
        for (var s = 0; s <= steps; s++) {
          var u = (s / steps) * e;
          var q2 = proj(L.at(u), L.lift * Math.sin(Math.PI * u));
          if (s === 0) ctx.moveTo(q2.x, q2.y); else ctx.lineTo(q2.x, q2.y);
          if (s > 0) prev = last;
          last = q2;
        }
        ctx.stroke();
        acc += L.dur;
      }
      if (prev && last && (Math.abs(last.x - prev.x) + Math.abs(last.y - prev.y)) > 0.01) {
        var ang = Math.atan2(last.y - prev.y, last.x - prev.x), ah = 12 * dpr;
        ctx.fillStyle = '#006A4E';
        ctx.beginPath();
        ctx.moveTo(last.x + Math.cos(ang) * ah * 0.4, last.y + Math.sin(ang) * ah * 0.4);
        ctx.lineTo(last.x - Math.cos(ang - 0.45) * ah, last.y - Math.sin(ang - 0.45) * ah);
        ctx.lineTo(last.x - Math.cos(ang + 0.45) * ah, last.y - Math.sin(ang + 0.45) * ah);
        ctx.closePath(); ctx.fill();
      }
      var qd = proj(dhaka), ql = proj(leuven), qm = proj(munster), qt = proj(tallinn);
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.arc(qd.x, qd.y, 4.5 * dpr, 0, 2 * Math.PI); ctx.fill();
      [qm, qt].forEach(function (q) {
        ctx.beginPath(); ctx.arc(q.x, q.y, 4.5 * dpr, 0, 2 * Math.PI);
        ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#006A4E'; ctx.stroke();
      });
      ctx.fillStyle = '#006A4E';
      ctx.beginPath(); ctx.arc(ql.x, ql.y, 5.5 * dpr, 0, 2 * Math.PI); ctx.fill();
      if (!reduce) {
        var pr = (t % 2000) / 2000;
        ctx.globalAlpha = 1 - pr; ctx.strokeStyle = '#006A4E'; ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.arc(ql.x, ql.y, (5.5 + 16 * pr) * dpr, 0, 2 * Math.PI); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.textBaseline = 'middle';
      ctx.font = (16 * dpr) + "px 'PT Serif', Georgia, serif";
      ctx.fillStyle = '#000000';
      ctx.fillText('Dhaka', qd.x + 11 * dpr, qd.y + 2 * dpr);
      ctx.fillStyle = '#006A4E';
      ctx.textAlign = 'right';
      ctx.fillText('Münster', qm.x - 4 * dpr, qm.y + 19 * dpr);
      ctx.textAlign = 'left';
      ctx.fillText('Tallinn', qt.x + 11 * dpr, qt.y - 2 * dpr);
      ctx.font = 'bold ' + (16 * dpr) + "px 'PT Serif', Georgia, serif";
      ctx.textAlign = 'right';
      ctx.fillText('Leuven', ql.x - 13 * dpr, ql.y - 2 * dpr);
      ctx.textAlign = 'left';
      if (!reduce) self.raf = requestAnimationFrame(frame); else self.raf = 0;
    }
    self.frame = frame;
    self.raf = requestAnimationFrame(frame);
  }
  start();
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        self.visible = en.isIntersecting;
        if (self.visible && !self.raf && self.frame) self.raf = requestAnimationFrame(self.frame);
      });
    }).observe(self.canvas);
  }
})();
