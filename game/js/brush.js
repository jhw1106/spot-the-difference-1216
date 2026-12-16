// NEARLY! — brush.js
// Small painting kit shared by every scene. Scenes are painted in a fixed
// 560 x 470 "panel space"; the engine scales that space into each picture
// frame, so a scene painter never cares where on screen it lands.
// Everything here is deterministic: seeded speckle, no Math.random, so the
// original and its twin differ ONLY where a difference says they do.
(function () {
  'use strict';

  var PANEL_W = 560;
  var PANEL_H = 470;

  // Deterministic pseudo-random stream (mulberry32) for grain and scatter.
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function grad(c, x0, y0, x1, y1, stops) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  function radial(c, x, y, r0, r1, stops) {
    var g = c.createRadialGradient(x, y, r0, x, y, r1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  function rect(c, x, y, w, h, fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }

  function rrect(c, x, y, w, h, r, fill) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
  }

  function circle(c, x, y, r, fill) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
  }

  function ellipse(c, x, y, rx, ry, fill, rot) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
  }

  function poly(c, pts, fill) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
  }

  function line(c, x0, y0, x1, y1, stroke, width) {
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.strokeStyle = stroke;
    c.lineWidth = width || 2;
    c.lineCap = 'round';
    c.stroke();
  }

  function curve(c, x0, y0, cx, cy, x1, y1, stroke, width) {
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(cx, cy, x1, y1);
    c.strokeStyle = stroke;
    c.lineWidth = width || 2;
    c.lineCap = 'round';
    c.stroke();
  }

  // Soft drop shadow blob under an object.
  function shadow(c, x, y, rx, ry, alpha) {
    ellipse(c, x, y, rx, ry, 'rgba(20,12,6,' + (alpha == null ? 0.22 : alpha) + ')');
  }

  // Speckled grain over a rectangle — paper, stone, snow, sand.
  function speckle(c, x, y, w, h, seed, count, color, maxR) {
    var rand = rng(seed);
    c.fillStyle = color;
    for (var i = 0; i < count; i++) {
      var px = x + rand() * w;
      var py = y + rand() * h;
      var r = 0.6 + rand() * (maxR || 1.6);
      c.beginPath();
      c.arc(px, py, r, 0, Math.PI * 2);
      c.fill();
    }
  }

  // A row of planks / boards with seams and a hint of grain.
  function planks(c, x, y, w, h, rows, base, seam, seed) {
    var rh = h / rows;
    var rand = rng(seed || 7);
    for (var i = 0; i < rows; i++) {
      rect(c, x, y + i * rh, w, rh, base);
      rect(c, x, y + i * rh, w, 2, 'rgba(255,255,255,0.10)');
      rect(c, x, y + (i + 1) * rh - 2, w, 2, seam);
      for (var g = 0; g < 5; g++) {
        var gy = y + i * rh + 3 + rand() * (rh - 6);
        line(c, x + rand() * w * 0.5, gy, x + w * 0.55 + rand() * w * 0.45, gy, 'rgba(0,0,0,0.07)', 1.4);
      }
      var joint = x + ((i * 173) % Math.max(1, Math.floor(w)));
      rect(c, joint, y + i * rh, 2, rh, seam);
    }
  }

  // Five-pointed star, centred.
  function star(c, x, y, r, fill, rot) {
    c.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.46;
      var a = (rot || -Math.PI / 2) + (i * Math.PI) / 5;
      var px = x + Math.cos(a) * rad;
      var py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
  }

  // A little hanging lantern with a warm core.
  function lantern(c, x, y, r, shell, glow) {
    circle(c, x, y, r * 2.1, radial(c, x, y, 1, r * 2.1, [[0, glow], [1, 'rgba(255,190,90,0)']]));
    ellipse(c, x, y, r, r * 1.18, shell);
    c.strokeStyle = 'rgba(90,40,10,0.35)';
    c.lineWidth = 1.2;
    for (var i = -2; i <= 2; i++) {
      c.beginPath();
      c.ellipse(x, y, Math.max(1.5, r * Math.abs(Math.cos(i * 0.55))), r * 1.18, 0, 0, Math.PI * 2);
      c.stroke();
    }
    rect(c, x - r * 0.42, y - r * 1.32, r * 0.84, r * 0.22, '#7a4a1e');
    rect(c, x - r * 0.42, y + r * 1.12, r * 0.84, r * 0.22, '#7a4a1e');
    line(c, x, y + r * 1.34, x, y + r * 1.85, '#c0392b', 2);
    circle(c, x, y + r * 1.95, r * 0.16, '#e8b13c');
  }

  // A round wall clock; hands point at hour/minute (fractions of a turn).
  function clock(c, x, y, r, face, rim, hourTurn, minuteTurn) {
    circle(c, x, y, r + 3, rim);
    circle(c, x, y, r, face);
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      var inner = i % 3 === 0 ? r * 0.74 : r * 0.84;
      line(c, x + Math.sin(a) * inner, y - Math.cos(a) * inner,
              x + Math.sin(a) * r * 0.92, y - Math.cos(a) * r * 0.92, '#4a3b28', i % 3 === 0 ? 2.4 : 1.3);
    }
    var ha = hourTurn * Math.PI * 2;
    var ma = minuteTurn * Math.PI * 2;
    line(c, x, y, x + Math.sin(ha) * r * 0.52, y - Math.cos(ha) * r * 0.52, '#33261a', 3.4);
    line(c, x, y, x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78, '#33261a', 2.2);
    circle(c, x, y, 3, '#b03a2e');
  }

  // A potted plant: terracotta pot, layered leaves.
  function plant(c, x, y, s, leaf, leafDark, pot) {
    shadow(c, x, y + 4 * s, 20 * s, 5 * s, 0.18);
    poly(c, [[x - 16 * s, y - 26 * s], [x + 16 * s, y - 26 * s], [x + 11 * s, y], [x - 11 * s, y]], pot || '#b3613a');
    rect(c, x - 18 * s, y - 32 * s, 36 * s, 8 * s, pot || '#b3613a');
    rect(c, x - 18 * s, y - 32 * s, 36 * s, 3 * s, 'rgba(255,255,255,0.18)');
    var leaves = [[-16, -52, -0.7], [-6, -66, -0.25], [6, -68, 0.2], [16, -54, 0.65], [0, -58, 0], [-11, -44, -0.5], [11, -46, 0.45]];
    for (var i = 0; i < leaves.length; i++) {
      var L = leaves[i];
      ellipse(c, x + L[0] * s, y + L[1] * s, 7 * s, 17 * s, i % 2 ? leafDark : leaf, L[2]);
    }
  }

  // A simple seated cat silhouette with ears, tail and closed-eye calm.
  function cat(c, x, y, s, fur, opts) {
    opts = opts || {};
    shadow(c, x, y + 3 * s, 26 * s, 6 * s, 0.2);
    // tail curling round the front
    c.beginPath();
    c.arc(x + 16 * s, y - 6 * s, 15 * s, Math.PI * 0.15, Math.PI * 1.25);
    c.strokeStyle = fur;
    c.lineWidth = 7 * s;
    c.lineCap = 'round';
    c.stroke();
    if (opts.tailTip) circle(c, x + 2 * s, y - 1 * s, 4.4 * s, opts.tailTip);
    ellipse(c, x, y - 20 * s, 19 * s, 22 * s, fur);            // body
    ellipse(c, x, y - 14 * s, 11 * s, 14 * s, 'rgba(255,255,255,0.20)'); // chest
    circle(c, x, y - 48 * s, 15 * s, fur);                     // head
    poly(c, [[x - 13 * s, y - 56 * s], [x - 15 * s, y - 72 * s], [x - 3 * s, y - 62 * s]], fur);
    poly(c, [[x + 13 * s, y - 56 * s], [x + 15 * s, y - 72 * s], [x + 3 * s, y - 62 * s]], fur);
    poly(c, [[x - 11 * s, y - 59 * s], [x - 12 * s, y - 68 * s], [x - 5 * s, y - 61 * s]], '#e8a2a2');
    poly(c, [[x + 11 * s, y - 59 * s], [x + 12 * s, y - 68 * s], [x + 5 * s, y - 61 * s]], '#e8a2a2');
    if (opts.stripes) {
      c.strokeStyle = 'rgba(0,0,0,0.22)';
      c.lineWidth = 2.4 * s;
      for (var i = -1; i <= 1; i++) {
        c.beginPath();
        c.arc(x + i * 9 * s, y - 26 * s, 12 * s, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();
      }
    }
    // face
    curve(c, x - 9 * s, y - 48 * s, x - 6 * s, y - 45 * s, x - 3 * s, y - 48 * s, '#3a2c20', 1.8 * s);
    curve(c, x + 3 * s, y - 48 * s, x + 6 * s, y - 45 * s, x + 9 * s, y - 48 * s, '#3a2c20', 1.8 * s);
    poly(c, [[x - 2.4 * s, y - 43 * s], [x + 2.4 * s, y - 43 * s], [x, y - 40 * s]], '#d97777');
    if (opts.bow) {
      poly(c, [[x + 9 * s, y - 62 * s], [x + 20 * s, y - 68 * s], [x + 20 * s, y - 55 * s]], opts.bow);
      poly(c, [[x + 9 * s, y - 62 * s], [x - 1 * s, y - 68 * s], [x - 1 * s, y - 55 * s]], opts.bow);
      circle(c, x + 9 * s, y - 62 * s, 3.4 * s, opts.bow);
    }
    if (opts.collar) {
      c.beginPath();
      c.arc(x, y - 38 * s, 12 * s, Math.PI * 0.2, Math.PI * 0.8);
      c.strokeStyle = opts.collar;
      c.lineWidth = 3.4 * s;
      c.stroke();
      circle(c, x, y - 27 * s, 3.2 * s, '#e8b13c');
    }
  }

  // A bird perched: body, head, beak, wing, tail. dir = 1 faces right.
  function bird(c, x, y, s, body, wing, dir) {
    dir = dir || 1;
    ellipse(c, x, y, 15 * s, 11 * s, body, -0.25 * dir);
    circle(c, x + 12 * s * dir, y - 9 * s, 8 * s, body);
    poly(c, [[x + 18 * s * dir, y - 11 * s], [x + 27 * s * dir, y - 8 * s], [x + 18 * s * dir, y - 5 * s]], '#e0912f');
    circle(c, x + 14 * s * dir, y - 11 * s, 1.9 * s, '#241a10');
    ellipse(c, x - 2 * s * dir, y - 1 * s, 10 * s, 6 * s, wing, -0.4 * dir);
    poly(c, [[x - 13 * s * dir, y + 2 * s], [x - 27 * s * dir, y + 10 * s], [x - 10 * s * dir, y + 9 * s]], wing);
    line(c, x + 2 * s, y + 10 * s, x + 2 * s, y + 17 * s, '#8a6a3a', 1.8 * s);
    line(c, x + 8 * s * dir, y + 10 * s, x + 8 * s * dir, y + 17 * s, '#8a6a3a', 1.8 * s);
  }

  // A fish facing dir, with stripes count and a tail fin.
  function fish(c, x, y, s, body, fin, dir, stripes, stripeColor) {
    dir = dir || 1;
    poly(c, [[x - 20 * s * dir, y], [x - 36 * s * dir, y - 13 * s], [x - 33 * s * dir, y], [x - 36 * s * dir, y + 13 * s]], fin);
    ellipse(c, x, y, 26 * s, 14 * s, body);
    ellipse(c, x + 6 * s * dir, y + 5 * s, 17 * s, 8 * s, 'rgba(255,255,255,0.22)');
    if (stripes) {
      c.save();
      c.beginPath();
      c.ellipse(x, y, 26 * s, 14 * s, 0, 0, Math.PI * 2);
      c.clip();
      c.fillStyle = stripeColor || 'rgba(255,255,255,0.75)';
      for (var i = 0; i < stripes; i++) {
        var sx = x + (-14 + i * 13) * s * dir;
        c.fillRect(sx - 3 * s, y - 15 * s, 6 * s, 30 * s);
      }
      c.restore();
    }
    poly(c, [[x + 2 * s * dir, y - 12 * s], [x + 12 * s * dir, y - 20 * s], [x + 13 * s * dir, y - 10 * s]], fin);
    ellipse(c, x + 4 * s * dir, y + 6 * s, 8 * s, 4.5 * s, fin, 0.5 * dir);
    circle(c, x + 17 * s * dir, y - 4 * s, 3.4 * s, '#ffffff');
    circle(c, x + 18 * s * dir, y - 4 * s, 2 * s, '#16202a');
  }

  // Bunting: a sagging string with triangle flags.
  function bunting(c, x0, y0, x1, y1, sag, colors, count, flagH) {
    var cx = (x0 + x1) / 2;
    var cy = Math.max(y0, y1) + sag;
    curve(c, x0, y0, cx, cy, x1, y1, 'rgba(60,40,20,0.65)', 2);
    for (var i = 0; i < count; i++) {
      var t0 = (i + 0.12) / count;
      var t1 = (i + 0.88) / count;
      var tm = (t0 + t1) / 2;
      function pt(t) {
        var u = 1 - t;
        return [u * u * x0 + 2 * u * t * cx + t * t * x1,
                u * u * y0 + 2 * u * t * cy + t * t * y1];
      }
      var a = pt(t0), b = pt(t1), m = pt(tm);
      poly(c, [a, b, [m[0], m[1] + (flagH || 26)]], colors[i % colors.length]);
    }
  }

  // Text helper with letter-spacing feel (canvas has no tracking pre-2023).
  function text(c, str, x, y, font, fill, align) {
    c.font = font;
    c.fillStyle = fill;
    c.textAlign = align || 'center';
    c.textBaseline = 'middle';
    c.fillText(str, x, y);
  }

  window.Brush = {
    W: PANEL_W,
    H: PANEL_H,
    rng: rng,
    grad: grad,
    radial: radial,
    rect: rect,
    rrect: rrect,
    circle: circle,
    ellipse: ellipse,
    poly: poly,
    line: line,
    curve: curve,
    shadow: shadow,
    speckle: speckle,
    planks: planks,
    star: star,
    lantern: lantern,
    clock: clock,
    plant: plant,
    cat: cat,
    bird: bird,
    fish: fish,
    bunting: bunting,
    text: text,
  };
})();
