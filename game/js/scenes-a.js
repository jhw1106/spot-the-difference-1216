// NEARLY! — scenes-a.js
// Scene painters 1-2. Each scene paints itself twice: once plain, once with
// alt(id) true for every difference, which flips exactly that one detail.
// Coordinates live in panel space (560 x 470, see brush.js).
(function () {
  'use strict';
  var B = window.Brush;
  window.Scenes = window.Scenes || [];

  /* ------------------------------------------------------------------ */
  /* 1 · Farmers' Market Morning — 5 differences                         */
  /* ------------------------------------------------------------------ */

  function crate(c, x, y, w, fruit, fruitDark, count, seed) {
    B.shadow(c, x + w / 2, y + 46, w / 2, 8, 0.2);
    // fruit mound
    var rand = B.rng(seed);
    for (var i = 0; i < count; i++) {
      var fx = x + 16 + (i % 5) * ((w - 30) / 4) + (rand() - 0.5) * 6;
      var fy = y + 6 - Math.floor(i / 5) * 15 + (rand() - 0.5) * 4;
      B.circle(c, fx, fy, 12.5, fruit);
      B.ellipse(c, fx - 4, fy - 4, 4.5, 3, 'rgba(255,255,255,0.4)', -0.6);
      B.line(c, fx, fy - 11, fx + 2, fy - 16, '#5a4020', 2);
      B.ellipse(c, fx + 7, fy - 15, 6, 3, '#4d7c3a', 0.5);
    }
    // slatted box
    B.rect(c, x, y + 8, w, 38, '#9a6a3c');
    B.planks(c, x, y + 8, w, 38, 3, '#a97644', 'rgba(70,42,16,0.55)', seed + 3);
    B.rect(c, x, y + 8, 7, 38, '#7d5527');
    B.rect(c, x + w - 7, y + 8, 7, 38, '#7d5527');
    B.rect(c, x - 3, y + 4, w + 6, 8, '#b98a52');
  }

  function stall(c, x, awningA, awningB, seed, sign) {
    // posts and counter
    B.rect(c, x + 8, 168, 9, 196, '#6e4a26');
    B.rect(c, x + 196, 168, 9, 196, '#6e4a26');
    B.rect(c, x, 322, 213, 16, '#8a5f33');
    B.planks(c, x, 338, 213, 58, 4, '#7d5527', 'rgba(50,30,10,0.5)', seed);
    B.rect(c, x, 322, 213, 4, 'rgba(255,235,200,0.35)');
    // striped awning with scalloped edge
    var stripes = 7;
    var sw = 228 / stripes;
    for (var i = 0; i < stripes; i++) {
      var col = i % 2 === 0 ? awningA : awningB;
      B.poly(c, [[x - 8 + i * sw, 168], [x - 8 + (i + 1) * sw, 168],
                 [x + 6 + (i + 1) * sw, 116], [x + 6 + i * sw, 116]], col);
      B.ellipse(c, x - 8 + (i + 0.5) * sw, 170, sw / 2, 9, col);
    }
    B.rect(c, x - 8, 166, 228, 3, 'rgba(0,0,0,0.14)');
    // hanging sign
    B.line(c, x + 92, 176, x + 92, 190, '#5a4020', 2);
    B.line(c, x + 122, 176, x + 122, 190, '#5a4020', 2);
    B.rrect(c, x + 78, 190, 58, 26, 4, '#f3e5c3');
    B.rrect(c, x + 81, 193, 52, 20, 3, '#e9d5a8');
    B.text(c, sign, x + 107, 204, 'bold 12px Georgia, serif', '#7d5527');
  }

  function paintMarket(c, alt, t) {
    // dawn sky
    B.rect(c, 0, 0, B.W, B.H, B.grad(c, 0, 0, 0, 330, [[0, '#f7c873'], [0.55, '#f9dc9e'], [1, '#fdeecb']]));
    // sun (difference: it has sunk in the twin)
    var sunY = alt('sun') ? 96 : 62;
    B.circle(c, 472, sunY, 58, B.radial(c, 472, sunY, 6, 58, [[0, 'rgba(255,214,120,0.85)'], [1, 'rgba(255,214,120,0)']]));
    B.circle(c, 472, sunY, 27, '#ffd76e');
    B.circle(c, 472, sunY, 27, 'rgba(255,255,255,0.12)');
    // birds
    B.curve(c, 96, 58, 104, 50, 112, 58, '#8a6a4a', 2.2);
    B.curve(c, 112, 58, 120, 50, 128, 58, '#8a6a4a', 2.2);
    B.curve(c, 150, 82, 156, 76, 162, 82, '#8a6a4a', 1.8);
    B.curve(c, 162, 82, 168, 76, 174, 82, '#8a6a4a', 1.8);
    // rooftops behind the stalls
    var roofs = [[-10, 196, 130, '#b4664a'], [104, 178, 120, '#a85a40'], [330, 186, 130, '#b4664a'], [442, 172, 128, '#9c5138']];
    for (var i = 0; i < roofs.length; i++) {
      var r = roofs[i];
      B.rect(c, r[0], r[1], r[2], 150, '#e8cba0');
      B.poly(c, [[r[0] - 8, r[1]], [r[0] + r[2] / 2, r[1] - 42], [r[0] + r[2] + 8, r[1]]], r[3]);
      B.rect(c, r[0] + r[2] - 34, r[1] - 52, 15, 30, '#c9a87e');
      B.rect(c, r[0] + 18, r[1] + 26, 22, 30, '#7d94a8');
      B.rect(c, r[0] + 18, r[1] + 26, 22, 5, 'rgba(255,255,255,0.5)');
      B.rect(c, r[0] + r[2] - 46, r[1] + 26, 22, 30, '#7d94a8');
    }
    // cobbled ground
    B.rect(c, 0, 392, B.W, 78, B.grad(c, 0, 392, 0, 470, [[0, '#cbb086'], [1, '#a98a5f']]));
    B.speckle(c, 0, 396, B.W, 70, 41, 260, 'rgba(90,64,34,0.16)', 2.2);
    B.speckle(c, 0, 396, B.W, 70, 43, 160, 'rgba(255,244,214,0.20)', 1.8);
    for (var row = 0; row < 3; row++) {
      var gy = 410 + row * 22;
      B.line(c, 0, gy, B.W, gy, 'rgba(90,64,34,0.20)', 2);
      for (var gx = (row % 2) * 34; gx < B.W; gx += 68) {
        B.line(c, gx, gy, gx - 8, gy + 22, 'rgba(90,64,34,0.16)', 2);
      }
    }
    // bunting across the aisle
    B.bunting(c, 30, 96, 530, 84, 52,
      ['#c0392b', '#e8b13c', '#2e7d6b', '#3d6e9e', '#d97742'], 11, 24);
    // stalls (difference: left awning repainted teal in the twin)
    stall(c, 34, alt('awning') ? '#2e7d6b' : '#c0392b', '#fdf6e3', 11, 'BREAD');
    stall(c, 314, '#3d6e9e', '#fdf6e3', 23, 'BLOOMS');
    // left stall goods: bread and jars
    for (var bIdx = 0; bIdx < 4; bIdx++) {
      var bx = 58 + bIdx * 46;
      B.ellipse(c, bx + 18, 308, 21, 12, '#d99a4e');
      B.ellipse(c, bx + 18, 303, 17, 9, '#eab26a');
      B.line(c, bx + 8, 300, bx + 14, 306, '#b97c36', 2.2);
      B.line(c, bx + 19, 298, bx + 25, 304, '#b97c36', 2.2);
    }
    for (var jIdx = 0; jIdx < 3; jIdx++) {
      var jx = 66 + jIdx * 34;
      B.rrect(c, jx, 262, 24, 34, 5, ['#c9553e', '#e8a13c', '#7d9b4a'][jIdx]);
      B.rect(c, jx + 2, 254, 20, 9, '#8a5f33');
      B.ellipse(c, jx + 7, 272, 3.5, 9, 'rgba(255,255,255,0.4)');
    }
    // right stall goods: flowers in buckets
    var petals = ['#d95f7a', '#e8b13c', '#9b6bc9', '#e8e3f2', '#d97742'];
    for (var fIdx = 0; fIdx < 3; fIdx++) {
      var fx2 = 348 + fIdx * 62;
      B.poly(c, [[fx2, 296], [fx2 + 38, 296], [fx2 + 33, 324], [fx2 + 5, 324]], '#7d8a94');
      B.rect(c, fx2, 296, 38, 5, '#97a5ae');
      for (var sIdx = 0; sIdx < 5; sIdx++) {
        var sx = fx2 + 6 + sIdx * 7;
        var sy = 262 + ((sIdx * 13 + fIdx * 7) % 16);
        B.line(c, fx2 + 19, 298, sx, sy + 8, '#4d7c3a', 2);
        for (var pIdx = 0; pIdx < 5; pIdx++) {
          var pa = (pIdx / 5) * Math.PI * 2;
          B.circle(c, sx + Math.cos(pa) * 6, sy + Math.sin(pa) * 6, 5.5, petals[(sIdx + fIdx) % petals.length]);
        }
        B.circle(c, sx, sy, 4, '#f7d154');
      }
    }
    // chalkboard price sign in the aisle
    B.shadow(c, 280, 404, 34, 7, 0.2);
    B.poly(c, [[252, 404], [262, 318], [298, 318], [308, 404]], '#5d4630');
    B.rrect(c, 258, 324, 44, 62, 3, '#33473c');
    B.text(c, 'FRESH', 280, 340, 'bold 11px Georgia, serif', '#f3e9cf');
    B.line(c, 266, 352, 294, 352, 'rgba(243,233,207,0.7)', 2);
    B.line(c, 266, 362, 288, 362, 'rgba(243,233,207,0.55)', 2);
    B.line(c, 266, 372, 292, 372, 'rgba(243,233,207,0.55)', 2);
    // crates in front (difference: one apple short in the twin)
    crate(c, 52, 396, 118, '#c0392b', '#96281b', alt('apple') ? 8 : 9, 61);
    crate(c, 388, 396, 118, '#e8912f', '#c96f16', 9, 71);
    crate(c, 196, 404, 92, '#7d9b4a', '#5d7a34', 7, 83);
    // barrel with the market cat (difference: a bow in the twin)
    B.shadow(c, 468, 402, 30, 7, 0.2);
    B.poly(c, [[442, 402], [446, 348], [490, 348], [494, 402]], '#8a5f33');
    B.ellipse(c, 468, 348, 22, 6, '#a97644');
    B.line(c, 444, 366, 492, 366, 'rgba(50,30,10,0.45)', 3);
    B.line(c, 443, 386, 493, 386, 'rgba(50,30,10,0.45)', 3);
    B.cat(c, 468, 346, 0.92, '#5b4a3f', { stripes: true, bow: alt('bow') ? '#d95f7a' : null, collar: '#c0392b' });
    // hanging lanterns (difference: the right one is missing in the twin)
    B.line(c, 128, 118, 128, 140, '#5a4020', 2);
    B.lantern(c, 128, 158, 13, '#e8a13c', 'rgba(255,196,96,0.5)');
    if (!alt('lantern')) {
      B.line(c, 428, 118, 428, 140, '#5a4020', 2);
      B.lantern(c, 428, 158, 13, '#d95f5f', 'rgba(255,170,120,0.5)');
    }
    // soft morning haze at the edges
    B.rect(c, 0, 0, B.W, B.H, B.radial(c, 280, 220, 240, 430, [[0, 'rgba(255,240,210,0)'], [1, 'rgba(150,90,30,0.14)']]));
  }

  window.Scenes.push({
    id: 'market',
    name: "Farmers' Market Morning",
    sub: 'Bread, blossoms and one very patient cat',
    grade: 'Gentle',
    time: 150,
    paint: paintMarket,
    diffs: [
      { id: 'sun', x: 472, y: 78, r: 40, label: 'the sun has sunk' },
      { id: 'awning', x: 140, y: 142, r: 52, label: 'the left awning was repainted' },
      { id: 'apple', x: 111, y: 402, r: 42, label: 'an apple is missing' },
      { id: 'bow', x: 476, y: 290, r: 34, label: 'the cat gained a bow' },
      { id: 'lantern', x: 428, y: 158, r: 36, label: 'a lantern vanished' },
    ],
  });

  /* ------------------------------------------------------------------ */
  /* 2 · The Clockmaker's Bench — 6 differences                          */
  /* ------------------------------------------------------------------ */

  function gear(c, x, y, r, teeth, fill, hole) {
    c.save();
    c.translate(x, y);
    c.fillStyle = fill;
    for (var i = 0; i < teeth; i++) {
      c.save();
      c.rotate((i / teeth) * Math.PI * 2);
      c.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.42);
      c.restore();
    }
    B.circle(c, 0, 0, r, fill);
    B.circle(c, 0, 0, r * 0.62, hole);
    B.circle(c, 0, 0, r * 0.2, fill);
    for (var s = 0; s < 4; s++) {
      var a = (s / 4) * Math.PI * 2 + 0.4;
      B.line(c, Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2,
                Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, fill, r * 0.16);
    }
    c.restore();
  }

  function shelfClock(c, x, y, r, face, rim, hour, minute) {
    B.shadow(c, x, y + r + 6, r * 0.9, 5, 0.25);
    B.clock(c, x, y, r, face, rim, hour, minute);
  }

  function paintClockmaker(c, alt, t) {
    // lamplit teal wall
    B.rect(c, 0, 0, B.W, B.H, B.grad(c, 0, 0, 0, 470, [[0, '#2e4a4a'], [0.7, '#27403f'], [1, '#1d3231']]));
    B.speckle(c, 0, 0, B.W, 340, 97, 300, 'rgba(255,255,255,0.03)', 1.6);
    // wainscot line
    B.rect(c, 0, 332, B.W, 6, '#1a2c2b');
    B.rect(c, 0, 332, B.W, 2, 'rgba(232,197,135,0.25)');
    // window with night sky (difference: crescent flips in the twin)
    B.rrect(c, 438, 34, 96, 132, 6, '#16283a');
    B.speckle(c, 444, 40, 84, 118, 131, 46, 'rgba(255,246,214,0.8)', 1.3);
    B.circle(c, 500, 74, 17, '#f3e5b8');
    B.circle(c, alt('moon') ? 492 : 508, 68, 15, '#16283a');
    B.poly(c, [[438, 166], [470, 132], [500, 152], [534, 128], [534, 166]], '#0f1e2c');
    B.rrect(c, 438, 34, 96, 132, 6, null);
    c.strokeStyle = '#6e4a26';
    c.lineWidth = 7;
    c.stroke();
    B.line(c, 486, 34, 486, 166, '#6e4a26', 5);
    B.line(c, 438, 100, 534, 100, '#6e4a26', 5);
    B.rect(c, 430, 164, 112, 9, '#7d5527');
    // big regulator clock (difference: it tells a different hour)
    B.rrect(c, 52, 30, 104, 196, 10, '#5d3d20');
    B.rrect(c, 58, 36, 92, 184, 8, '#6e4a26');
    B.clock(c, 104, 92, 42, '#f6ecd4', '#8a5f33', alt('hour') ? 0.72 : 0.34, alt('hour') ? 0.08 : 0.62);
    B.rrect(c, 76, 146, 56, 66, 6, '#3d2a16');
    var swing = Math.sin((t || 0) * 2.2) * 10;
    B.line(c, 104, 150, 104 + swing, 196, '#c9a227', 3);
    B.circle(c, 104 + swing, 202, 11, '#e8b13c');
    B.circle(c, 100 + swing, 198, 3.5, 'rgba(255,255,255,0.55)');
    // shelf of clocks
    B.rect(c, 186, 128, 228, 9, '#6e4a26');
    B.poly(c, [[198, 137], [198, 152], [214, 137]], '#54381c');
    B.poly(c, [[402, 137], [402, 152], [386, 137]], '#54381c');
    shelfClock(c, 228, 92, 33, '#f6ecd4', '#7d3b2e', 0.08, 0.5);
    shelfClock(c, 302, 88, 37, '#e9f0e4', '#2e5d50', 0.55, 0.18);
    shelfClock(c, 374, 94, 31, '#f9e8d8', '#3d5a80', 0.9, 0.75);
    // second shelf: jars of screws, a tiny plant, books
    B.rect(c, 186, 232, 228, 9, '#6e4a26');
    B.poly(c, [[198, 241], [198, 256], [214, 241]], '#54381c');
    B.poly(c, [[402, 241], [402, 256], [386, 241]], '#54381c');
    for (var j = 0; j < 3; j++) {
      var jx = 202 + j * 40;
      B.rrect(c, jx, 192, 30, 40, 5, 'rgba(190,220,225,0.35)');
      B.speckle(c, jx + 3, 206, 24, 22, 150 + j, 26, 'rgba(220,190,120,0.85)', 1.7);
      B.rect(c, jx - 2, 186, 34, 8, '#8a5f33');
    }
    B.plant(c, 348, 232, 0.72, '#5d9b6a', '#3f7a4c');
    // leaning books (difference: top book changes colour)
    var bookCols = ['#7d3b2e', '#2e5d50', alt('book') ? '#c9862b' : '#3d5a80'];
    for (var bk = 0; bk < 3; bk++) {
      var bx = 378 + bk * 13;
      c.save();
      c.translate(bx, 232);
      c.rotate(bk === 2 ? 0.16 : 0);
      B.rect(c, -6, -44 + bk * 3, 12, 44 - bk * 3, bookCols[bk]);
      B.rect(c, -6, -38 + bk * 3, 12, 3, 'rgba(246,236,212,0.8)');
      c.restore();
    }
    // workbench
    B.rect(c, 24, 356, 512, 18, '#8a5f33');
    B.planks(c, 24, 374, 512, 72, 3, '#6e4a26', 'rgba(40,24,8,0.55)', 19);
    B.rect(c, 24, 356, 512, 4, 'rgba(255,235,200,0.3)');
    // bench mat with an opened clock movement
    B.rrect(c, 196, 316, 190, 42, 6, '#33524a');
    B.rrect(c, 196, 316, 190, 42, 6, null);
    c.strokeStyle = 'rgba(232,197,135,0.4)';
    c.lineWidth = 2;
    c.stroke();
    gear(c, 248, 336, 17, 12, '#c9a227', '#33524a');
    gear(c, 290, 342, 12, 10, '#b08a3e', '#33524a');
    gear(c, 322, 330, 9, 9, '#d9b44a', '#33524a');
    // difference: an extra loose gear appears in the twin
    if (alt('gear')) gear(c, 356, 346, 11, 11, '#c9a227', '#33524a');
    // screwdriver and tweezers
    B.line(c, 210, 352, 238, 344, '#c0c8cc', 3);
    B.rrect(c, 192, 348, 20, 8, 4, '#c0392b');
    B.line(c, 330, 354, 362, 348, '#c0c8cc', 2.4);
    B.line(c, 330, 358, 362, 350, '#a8b2b8', 2.4);
    // magnifier on a stand
    B.line(c, 150, 356, 166, 300, '#4a4a52', 5);
    B.ellipse(c, 150, 358, 22, 6, '#3a3a42');
    B.circle(c, 172, 284, 27, 'rgba(200,230,240,0.20)');
    c.beginPath();
    c.arc(172, 284, 27, 0, Math.PI * 2);
    c.strokeStyle = '#c9a227';
    c.lineWidth = 5;
    c.stroke();
    B.curve(c, 156, 268, 166, 258, 182, 262, 'rgba(255,255,255,0.65)', 4);
    // desk lamp (difference: shade repainted amber in the twin)
    B.ellipse(c, 482, 358, 30, 8, '#2c2c34');
    B.line(c, 482, 354, 462, 288, '#3a3a42', 6);
    B.line(c, 462, 288, 448, 252, '#3a3a42', 6);
    B.circle(c, 462, 288, 7, '#c9a227');
    var shade = alt('lamp') ? '#d98a2b' : '#2e7d5b';
    B.poly(c, [[418, 262], [478, 262], [462, 224], [434, 224]], shade);
    B.ellipse(c, 448, 262, 30, 7, '#f7d98a');
    B.circle(c, 448, 286, 74, B.radial(c, 448, 272, 8, 92, [[0, 'rgba(255,214,140,0.34)'], [1, 'rgba(255,214,140,0)']]));
    // mug of tea (difference: stripes in the twin)
    B.shadow(c, 112, 358, 24, 6, 0.25);
    B.rrect(c, 92, 320, 40, 36, 6, '#b03a2e');
    if (alt('mug')) {
      B.rect(c, 92, 330, 40, 5, '#f6ecd4');
      B.rect(c, 92, 342, 40, 5, '#f6ecd4');
    }
    B.ellipse(c, 112, 321, 20, 5, '#6e3b1e');
    c.beginPath();
    c.arc(136, 338, 11, -Math.PI / 2, Math.PI / 2);
    c.strokeStyle = '#b03a2e';
    c.lineWidth = 6;
    c.stroke();
    var steam = Math.sin((t || 0) * 1.7) * 3;
    B.curve(c, 104, 312, 100 + steam, 298, 106, 286, 'rgba(240,240,235,0.5)', 3);
    B.curve(c, 120, 312, 124 - steam, 298, 118, 286, 'rgba(240,240,235,0.4)', 3);
    // scattered screws and a pocket watch
    B.speckle(c, 40, 336, 90, 16, 211, 22, 'rgba(220,190,120,0.8)', 1.6);
    B.circle(c, 428, 344, 15, '#c9a227');
    B.circle(c, 428, 344, 12, '#f6ecd4');
    B.line(c, 428, 344, 428, 335, '#33261a', 2);
    B.line(c, 428, 344, 434, 347, '#33261a', 2);
    B.circle(c, 428, 326, 5, null);
    c.beginPath();
    c.arc(428, 326, 5, 0, Math.PI * 2);
    c.strokeStyle = '#c9a227';
    c.lineWidth = 2.6;
    c.stroke();
    // warm vignette
    B.rect(c, 0, 0, B.W, B.H, B.radial(c, 330, 240, 200, 460, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(6,14,14,0.34)']]));
  }

  window.Scenes.push({
    id: 'clockmaker',
    name: "The Clockmaker's Bench",
    sub: 'Every clock agrees, except when it does not',
    grade: 'Easy',
    time: 170,
    paint: paintClockmaker,
    diffs: [
      { id: 'hour', x: 104, y: 92, r: 46, label: 'the big clock tells another hour' },
      { id: 'moon', x: 500, y: 74, r: 32, label: 'the crescent turned around' },
      { id: 'book', x: 404, y: 208, r: 32, label: 'the top book changed colour' },
      { id: 'lamp', x: 448, y: 244, r: 40, label: 'the lamp shade was repainted' },
      { id: 'gear', x: 356, y: 346, r: 28, label: 'an extra gear appeared' },
      { id: 'mug', x: 112, y: 338, r: 32, label: 'the mug gained stripes' },
    ],
  });
})();
