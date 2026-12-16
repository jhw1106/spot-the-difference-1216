// NEARLY! — scenes-c.js
// Scene painters 5-6: a rooftop observatory and a toy workshop.
// The last two scenes hide nine and ten differences; several are small.
(function () {
  'use strict';
  var B = window.Brush;
  window.Scenes = window.Scenes || [];

  /* ------------------------------------------------------------------ */
  /* 5 · Rooftop Observatory — 9 differences                             */
  /* ------------------------------------------------------------------ */

  function houseRow(c, baseY, seed, litWindows) {
    var rand = B.rng(seed);
    var x = -14;
    var wi = 0;
    while (x < B.W + 20) {
      var w = 86 + rand() * 54;
      var h = 92 + rand() * 66;
      var tone = ['#3a3f5c', '#43405e', '#363b57', '#403a55'][Math.floor(rand() * 4)];
      B.rect(c, x, baseY - h, w, h, tone);
      B.poly(c, [[x - 6, baseY - h], [x + w / 2, baseY - h - 30 - rand() * 16], [x + w + 6, baseY - h]], '#2c2f47');
      // chimney
      if (rand() > 0.35) {
        var chx = x + w * (0.2 + rand() * 0.55);
        B.rect(c, chx, baseY - h - 34, 15, 30, '#4a4258');
        B.rect(c, chx - 2, baseY - h - 38, 19, 6, '#5a5068');
      }
      // windows
      for (var wy = baseY - h + 20; wy < baseY - 26; wy += 34) {
        for (var wx = x + 13; wx < x + w - 16; wx += 30) {
          wi++;
          var lit = litWindows.indexOf(wi) !== -1;
          B.rect(c, wx, wy, 16, 21, lit ? '#ffd98a' : '#23273e');
          if (lit) B.rect(c, wx, wy, 16, 4, 'rgba(255,255,255,0.45)');
          B.line(c, wx + 8, wy, wx + 8, wy + 21, 'rgba(20,22,38,0.5)', 2);
        }
      }
      x += w + 4;
    }
  }

  function paintObservatory(c, alt, t) {
    // deep night sky
    B.rect(c, 0, 0, B.W, B.H, B.grad(c, 0, 0, 0, 470, [[0, '#141b38'], [0.55, '#232c52'], [1, '#39406e']]));
    var stars = B.rng(503);
    for (var i = 0; i < 150; i++) {
      var sx = stars() * B.W;
      var sy = stars() * 300;
      var tw = 0.45 + 0.55 * Math.abs(Math.sin((t || 0) * 1.6 + i * 1.7));
      B.circle(c, sx, sy, 0.8 + stars() * 1.5, 'rgba(255,248,220,' + (0.75 * tw).toFixed(3) + ')');
    }
    // a constellation, dotted in (difference: one star missing)
    var cons = [[66, 66], [98, 48], [128, 72], [154, 52], [182, 84], [214, 66]];
    c.strokeStyle = 'rgba(180,205,255,0.4)';
    c.lineWidth = 1.6;
    c.setLineDash([4, 5]);
    c.beginPath();
    for (var ci = 0; ci < cons.length; ci++) {
      if (ci === 0) c.moveTo(cons[ci][0], cons[ci][1]);
      else c.lineTo(cons[ci][0], cons[ci][1]);
    }
    c.stroke();
    c.setLineDash([]);
    for (var cj = 0; cj < cons.length; cj++) {
      if (alt('constellation') && cj === 3) continue;
      B.star(c, cons[cj][0], cons[cj][1], 6.5, '#fff3c9');
    }
    // moon (difference: crescent fills out in the twin)
    B.circle(c, 482, 74, 52, B.radial(c, 482, 74, 10, 52, [[0, 'rgba(243,229,184,0.4)'], [1, 'rgba(243,229,184,0)']]));
    B.circle(c, 482, 74, 29, '#f3e5b8');
    B.circle(c, 470, 64, 6, 'rgba(205,180,130,0.5)');
    B.circle(c, 492, 86, 4.4, 'rgba(205,180,130,0.45)');
    B.circle(c, 486, 58, 3.4, 'rgba(205,180,130,0.4)');
    if (!alt('moon')) B.circle(c, 500, 64, 26, '#1a2145');
    // shooting star (difference: only in the twin)
    if (alt('meteor')) {
      B.line(c, 318, 52, 368, 84, 'rgba(255,248,220,0.9)', 3);
      B.line(c, 318, 52, 352, 74, 'rgba(255,248,220,0.4)', 6);
      B.star(c, 372, 87, 7, '#fff8dc');
    }
    // far rooftops, then the observatory hill of roofs
    houseRow(c, 470, 509, [3, 7, 11, 16, 21, 26, 30]);
    // the observatory: brick drum, open dome, telescope
    B.shadow(c, 168, 404, 108, 14, 0.35);
    B.rect(c, 84, 268, 168, 138, '#5c4250');
    B.planks(c, 84, 268, 168, 138, 9, '#634857', 'rgba(40,24,34,0.5)', 521);
    B.rrect(c, 140, 330, 52, 76, 22, '#3d2a34');
    B.circle(c, 182, 372, 4, '#e8b13c');
    B.rrect(c, 102, 292, 30, 38, 6, '#ffd98a');
    B.line(c, 117, 292, 117, 330, 'rgba(90,60,30,0.5)', 3);
    B.rrect(c, 202, 292, 30, 38, 6, '#2c2f47');
    // dome with its slit open
    c.beginPath();
    c.arc(168, 268, 92, Math.PI, 0);
    c.closePath();
    c.fillStyle = B.grad(c, 76, 176, 260, 268, [[0, '#7d94a8'], [0.5, '#5d7186'], [1, '#43536a']]);
    c.fill();
    c.strokeStyle = 'rgba(30,38,54,0.35)';
    c.lineWidth = 2;
    for (var rib = -3; rib <= 3; rib++) {
      c.beginPath();
      c.ellipse(168, 268, Math.abs(rib) * 26 + 4, 92, 0, Math.PI, Math.PI * 2);
      c.stroke();
    }
    B.poly(c, [[196, 268], [228, 196], [252, 206], [224, 268]], '#141b38');
    // telescope poking out (difference: it has swung to a new star)
    var tilt = alt('telescope') ? 0.78 : 0.46;
    c.save();
    c.translate(212, 252);
    c.rotate(tilt);
    B.rrect(c, -13, -104, 26, 108, 9, '#c9862b');
    B.rrect(c, -13, -104, 9, 108, 5, 'rgba(255,255,255,0.28)');
    B.rect(c, -16, -112, 32, 14, '#8a5a1e');
    B.ellipse(c, 0, -112, 14, 5, '#bfe3f2');
    B.rect(c, -16, -38, 32, 8, '#8a5a1e');
    B.rrect(c, -6, 2, 12, 22, 4, '#5d4630');
    c.restore();
    B.poly(c, [[212, 262], [188, 306], [204, 306]], '#39424f');
    B.poly(c, [[212, 262], [236, 306], [220, 306]], '#2c3440');
    // water tower on the right roofs
    B.rect(c, 452, 300, 8, 74, '#2c2f47');
    B.rect(c, 508, 300, 8, 74, '#2c2f47');
    B.line(c, 452, 330, 516, 362, '#2c2f47', 5);
    B.line(c, 516, 330, 452, 362, '#2c2f47', 5);
    B.poly(c, [[444, 306], [452, 240], [516, 240], [524, 306]], '#655a7a');
    B.rect(c, 450, 262, 68, 6, 'rgba(232,197,135,0.35)');
    B.poly(c, [[440, 242], [484, 208], [528, 242]], '#4a4258');
    B.line(c, 484, 208, 484, 192, '#2c2f47', 4);
    B.circle(c, 484, 188, 5, '#e0483e');
    // string lights between dome and tower (difference: one bulb out)
    var bulbCols = ['#ffd98a', '#ff9d7a', '#9ad1ff', '#b8e6a3', '#ffb8d9'];
    c.beginPath();
    c.moveTo(252, 238);
    c.quadraticCurveTo(352, 292, 452, 248);
    c.strokeStyle = 'rgba(20,22,38,0.8)';
    c.lineWidth = 2.4;
    c.stroke();
    for (var bi = 0; bi < 9; bi++) {
      var bt = (bi + 0.5) / 9;
      var bu = 1 - bt;
      var bx = bu * bu * 252 + 2 * bu * bt * 352 + bt * bt * 452;
      var by = bu * bu * 238 + 2 * bu * bt * 292 + bt * bt * 248;
      var out = alt('bulb') && bi === 4;
      B.line(c, bx, by, bx, by + 7, 'rgba(20,22,38,0.8)', 2);
      if (!out) B.circle(c, bx, by + 13, 13, B.radial(c, bx, by + 13, 2, 13, [[0, 'rgba(255,220,150,0.5)'], [1, 'rgba(255,220,150,0)']]));
      B.circle(c, bx, by + 13, 5.4, out ? '#4a4a58' : bulbCols[bi % bulbCols.length]);
    }
    // owl on a chimney (difference: it blinks shut in the twin)
    B.rect(c, 378, 318, 34, 58, '#4a4258');
    B.rect(c, 374, 310, 42, 10, '#5a5068');
    B.ellipse(c, 395, 284, 19, 25, '#7a5c42');
    B.ellipse(c, 395, 292, 12, 16, '#c9a87e');
    B.poly(c, [[380, 268], [376, 250], [390, 260]], '#7a5c42');
    B.poly(c, [[410, 268], [414, 250], [400, 260]], '#7a5c42');
    B.circle(c, 387, 272, 8.5, '#f3e5c3');
    B.circle(c, 403, 272, 8.5, '#f3e5c3');
    if (alt('owl')) {
      B.curve(c, 381, 272, 387, 276, 393, 272, '#3a2c20', 2.4);
      B.curve(c, 397, 272, 403, 276, 409, 272, '#3a2c20', 2.4);
    } else {
      B.circle(c, 387, 272, 3.8, '#241a10');
      B.circle(c, 403, 272, 3.8, '#241a10');
      B.circle(c, 388.4, 270.6, 1.3, '#ffffff');
      B.circle(c, 404.4, 270.6, 1.3, '#ffffff');
    }
    B.poly(c, [[391, 280], [399, 280], [395, 286]], '#e0912f');
    B.ellipse(c, 378, 290, 7, 15, '#63482f', 0.3);
    B.ellipse(c, 412, 290, 7, 15, '#63482f', -0.3);
    // laundry line on the left roof (difference: shirt changes colour)
    B.line(c, 18, 348, 150, 366, 'rgba(230,235,245,0.55)', 2.2);
    var shirt = alt('shirt') ? '#d95f7a' : '#e8e3f2';
    B.poly(c, [[44, 352], [58, 346], [66, 354], [76, 350], [84, 358], [76, 364], [76, 392], [52, 392], [52, 364], [44, 360]], shirt);
    B.rect(c, 92, 360, 26, 34, '#3d6e9e');
    B.rect(c, 92, 360, 26, 6, '#2f587e');
    B.rect(c, 126, 364, 9, 20, '#e8b13c');
    B.rect(c, 138, 365, 9, 20, '#e8b13c');
    // rooftop cat watching the sky (difference: bell on its collar)
    B.poly(c, [[428, 470], [428, 424], [560, 406], [560, 470]], '#2c2f47');
    B.cat(c, 492, 424, 0.95, '#33313f', { collar: '#7d3b2e' });
    if (alt('bell')) B.circle(c, 492, 398, 6, '#ffd76e');
    // potted herbs on the near roof
    B.plant(c, 306, 452, 0.85, '#5d9b6a', '#3f7a4c', '#7d4a34');
    B.plant(c, 352, 458, 0.66, '#6fae7a', '#4d8a5a', '#8a5a3e');
    // one more lit window (difference: it lights up in the twin)
    B.rect(c, 322, 392, 18, 24, alt('window') ? '#ffd98a' : '#23273e');
    if (alt('window')) {
      B.rect(c, 322, 392, 18, 5, 'rgba(255,255,255,0.45)');
      B.circle(c, 331, 404, 26, B.radial(c, 331, 404, 3, 26, [[0, 'rgba(255,217,138,0.4)'], [1, 'rgba(255,217,138,0)']]));
    }
    B.line(c, 331, 392, 331, 416, 'rgba(20,22,38,0.5)', 2);
    // gentle night vignette
    B.rect(c, 0, 0, B.W, B.H, B.radial(c, 280, 210, 220, 470, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(8,10,28,0.36)']]));
  }

  window.Scenes.push({
    id: 'observatory',
    name: 'Rooftop Observatory',
    sub: 'Nine small changes under a very large sky',
    grade: 'Hard',
    time: 230,
    paint: paintObservatory,
    diffs: [
      { id: 'constellation', x: 154, y: 52, r: 28, label: 'a constellation star went out' },
      { id: 'moon', x: 482, y: 74, r: 38, label: 'the crescent filled out' },
      { id: 'meteor', x: 344, y: 68, r: 40, label: 'a shooting star streaked by' },
      { id: 'telescope', x: 268, y: 162, r: 50, label: 'the telescope swung over' },
      { id: 'bulb', x: 352, y: 280, r: 28, label: 'one string bulb went out' },
      { id: 'owl', x: 395, y: 278, r: 34, label: 'the owl blinked shut' },
      { id: 'shirt', x: 64, y: 370, r: 32, label: 'the shirt changed colour' },
      { id: 'window', x: 331, y: 404, r: 28, label: 'another window lit up' },
      { id: 'bell', x: 492, y: 400, r: 30, label: 'the cat gained a bell' },
    ],
  });

  /* ------------------------------------------------------------------ */
  /* 6 · The Toy Workshop — 10 differences                               */
  /* ------------------------------------------------------------------ */

  function teddy(c, x, y, s, bow) {
    B.shadow(c, x, y + 4 * s, 30 * s, 7 * s, 0.2);
    B.ellipse(c, x - 20 * s, y - 6 * s, 13 * s, 9 * s, '#a9764a', 0.5);
    B.ellipse(c, x + 20 * s, y - 6 * s, 13 * s, 9 * s, '#a9764a', -0.5);
    B.ellipse(c, x, y - 26 * s, 24 * s, 27 * s, '#b98a5a');
    B.ellipse(c, x, y - 20 * s, 15 * s, 18 * s, '#e3c49a');
    B.ellipse(c, x - 27 * s, y - 38 * s, 9 * s, 17 * s, '#a9764a', 0.6);
    B.ellipse(c, x + 27 * s, y - 38 * s, 9 * s, 17 * s, '#a9764a', -0.6);
    B.circle(c, x - 17 * s, y - 68 * s, 10 * s, '#a9764a');
    B.circle(c, x + 17 * s, y - 68 * s, 10 * s, '#a9764a');
    B.circle(c, x - 17 * s, y - 68 * s, 5 * s, '#e3c49a');
    B.circle(c, x + 17 * s, y - 68 * s, 5 * s, '#e3c49a');
    B.circle(c, x, y - 56 * s, 21 * s, '#b98a5a');
    B.ellipse(c, x, y - 48 * s, 11 * s, 8 * s, '#e3c49a');
    B.ellipse(c, x, y - 52 * s, 4.4 * s, 3.2 * s, '#4a3220');
    B.curve(c, x, y - 49 * s, x, y - 45 * s, x - 4 * s, y - 43 * s, '#4a3220', 1.8 * s);
    B.curve(c, x, y - 49 * s, x, y - 45 * s, x + 4 * s, y - 43 * s, '#4a3220', 1.8 * s);
    B.circle(c, x - 8 * s, y - 60 * s, 2.8 * s, '#2c1e12');
    B.circle(c, x + 8 * s, y - 60 * s, 2.8 * s, '#2c1e12');
    if (bow) {
      B.poly(c, [[x, y - 38 * s], [x - 13 * s, y - 44 * s], [x - 13 * s, y - 31 * s]], bow);
      B.poly(c, [[x, y - 38 * s], [x + 13 * s, y - 44 * s], [x + 13 * s, y - 31 * s]], bow);
      B.circle(c, x, y - 38 * s, 3.6 * s, bow);
    }
  }

  function robot(c, x, y, s, light) {
    B.shadow(c, x, y + 3 * s, 26 * s, 6 * s, 0.2);
    B.rect(c, x - 14 * s, y - 16 * s, 11 * s, 16 * s, '#7d8a94');
    B.rect(c, x + 3 * s, y - 16 * s, 11 * s, 16 * s, '#7d8a94');
    B.rrect(c, x - 24 * s, y - 58 * s, 48 * s, 44 * s, 7 * s, '#a8b6bf');
    B.rrect(c, x - 24 * s, y - 58 * s, 48 * s, 12 * s, 6 * s, 'rgba(255,255,255,0.35)');
    B.rrect(c, x - 15 * s, y - 50 * s, 30 * s, 20 * s, 4 * s, '#33424f');
    B.circle(c, x - 7 * s, y - 40 * s, 4.4 * s, light);
    B.circle(c, x + 7 * s, y - 40 * s, 4.4 * s, '#e8b13c');
    for (var i = 0; i < 3; i++) B.rect(c, x - 12 * s + i * 9 * s, y - 26 * s, 6 * s, 8 * s, ['#c0392b', '#2e7d6b', '#3d6e9e'][i]);
    B.rrect(c, x - 36 * s, y - 56 * s, 10 * s, 34 * s, 5 * s, '#8fa3ae');
    B.rrect(c, x + 26 * s, y - 56 * s, 10 * s, 34 * s, 5 * s, '#8fa3ae');
    B.circle(c, x - 31 * s, y - 18 * s, 6 * s, '#7d8a94');
    B.circle(c, x + 31 * s, y - 18 * s, 6 * s, '#7d8a94');
    B.rrect(c, x - 19 * s, y - 94 * s, 38 * s, 32 * s, 7 * s, '#b8c6cf');
    B.rrect(c, x - 13 * s, y - 88 * s, 26 * s, 15 * s, 5 * s, '#22303c');
    B.circle(c, x - 6 * s, y - 80 * s, 3.6 * s, '#7ae0d4');
    B.circle(c, x + 6 * s, y - 80 * s, 3.6 * s, '#7ae0d4');
    B.rect(c, x - 7 * s, y - 69 * s, 14 * s, 3 * s, '#5d7186');
    B.rect(c, x - 26 * s, y - 84 * s, 6 * s, 14 * s, '#c0392b');
    B.rect(c, x + 20 * s, y - 84 * s, 6 * s, 14 * s, '#c0392b');
    B.line(c, x, y - 94 * s, x, y - 110 * s, '#7d8a94', 3.4 * s);
    B.circle(c, x, y - 114 * s, 6 * s, light);
  }

  function paintWorkshop(c, alt, t) {
    // warm plaster wall and floorboards
    B.rect(c, 0, 0, B.W, 372, B.grad(c, 0, 0, 0, 372, [[0, '#f2ddba'], [1, '#e8cba0']]));
    B.speckle(c, 0, 0, B.W, 372, 601, 260, 'rgba(160,116,64,0.10)', 1.7);
    B.planks(c, 0, 372, B.W, 98, 4, '#a97644', 'rgba(80,50,20,0.45)', 607);
    B.rect(c, 0, 368, B.W, 7, '#8a5f33');
    // round window with afternoon light
    B.circle(c, 488, 86, 52, '#bfe3f2');
    B.circle(c, 488, 86, 52, B.grad(c, 436, 34, 540, 138, [[0, 'rgba(255,244,200,0.55)'], [1, 'rgba(255,244,200,0)']]));
    B.ellipse(c, 462, 66, 22, 10, 'rgba(255,255,255,0.85)');
    B.ellipse(c, 512, 96, 26, 11, 'rgba(255,255,255,0.7)');
    B.poly(c, [[436, 138], [470, 104], [506, 126], [540, 108], [540, 138]], '#8fb573');
    c.beginPath();
    c.arc(488, 86, 52, 0, Math.PI * 2);
    c.strokeStyle = '#8a5f33';
    c.lineWidth = 8;
    c.stroke();
    B.line(c, 488, 34, 488, 138, '#8a5f33', 5);
    B.line(c, 436, 86, 540, 86, '#8a5f33', 5);
    // kite leaning by the window (difference: one tail bow fewer)
    B.poly(c, [[408, 44], [440, 88], [408, 140], [376, 88]], '#d95f7a');
    B.poly(c, [[408, 44], [440, 88], [408, 88]], '#e8b13c');
    B.poly(c, [[408, 88], [376, 88], [408, 140]], '#3d6e9e');
    B.line(c, 408, 44, 408, 140, 'rgba(90,50,30,0.5)', 2);
    B.line(c, 376, 88, 440, 88, 'rgba(90,50,30,0.5)', 2);
    c.beginPath();
    c.moveTo(408, 140);
    c.bezierCurveTo(392, 168, 420, 184, 404, 212);
    c.strokeStyle = '#8a6a3a';
    c.lineWidth = 2.2;
    c.stroke();
    var kiteBows = alt('kite') ? 2 : 3;
    var bowPts = [[402, 160], [410, 182], [406, 204]];
    for (var kb = 0; kb < kiteBows; kb++) {
      var bp = bowPts[kb];
      B.poly(c, [[bp[0], bp[1]], [bp[0] - 11, bp[1] - 6], [bp[0] - 11, bp[1] + 6]], '#2e7d6b');
      B.poly(c, [[bp[0], bp[1]], [bp[0] + 11, bp[1] - 6], [bp[0] + 11, bp[1] + 6]], '#2e7d6b');
      B.circle(c, bp[0], bp[1], 3, '#256a59');
    }
    // star garland across the top (difference: a star missing)
    c.beginPath();
    c.moveTo(24, 40);
    c.quadraticCurveTo(200, 92, 368, 44);
    c.strokeStyle = 'rgba(120,84,40,0.6)';
    c.lineWidth = 2.2;
    c.stroke();
    for (var gi = 0; gi < 7; gi++) {
      if (alt('garland') && gi === 3) continue;
      var gt = (gi + 0.5) / 7;
      var gu = 1 - gt;
      var gx = gu * gu * 24 + 2 * gu * gt * 200 + gt * gt * 368;
      var gy = gu * gu * 40 + 2 * gu * gt * 92 + gt * gt * 44;
      B.line(c, gx, gy, gx, gy + 9, 'rgba(120,84,40,0.6)', 2);
      B.star(c, gx, gy + 20, 11, ['#e8b13c', '#d95f7a', '#2e7d6b'][gi % 3], gi * 0.3);
    }
    // top shelf: teddy, robot, stacking rings
    B.rect(c, 30, 206, 330, 11, '#8a5f33');
    B.poly(c, [[44, 217], [44, 234], [62, 217]], '#6e4a26');
    B.poly(c, [[346, 217], [346, 234], [328, 217]], '#6e4a26');
    teddy(c, 92, 206, 1.05, alt('teddy') ? '#3d6e9e' : '#c0392b');
    robot(c, 212, 206, 0.92, alt('robot') ? '#46c46a' : '#e0483e');
    // stacking rings
    B.shadow(c, 306, 208, 36, 6, 0.18);
    B.rect(c, 302, 118, 8, 88, '#8a5f33');
    var rings = [[44, '#c0392b'], [38, '#e8912f'], [32, '#e8b13c'], [26, '#2e7d6b'], [20, '#3d6e9e']];
    for (var ri = 0; ri < rings.length; ri++) {
      B.rrect(c, 306 - rings[ri][0] / 2, 192 - ri * 15, rings[ri][0], 14, 7, rings[ri][1]);
      B.rrect(c, 306 - rings[ri][0] / 2, 192 - ri * 15, rings[ri][0], 5, 3, 'rgba(255,255,255,0.3)');
    }
    B.circle(c, 306, 112, 9, '#d95f7a');
    // jack-in-the-box (difference: he has popped out in the twin)
    B.shadow(c, 66, 368, 38, 7, 0.2);
    B.rrect(c, 34, 318, 64, 50, 6, '#3d6e9e');
    B.star(c, 66, 343, 15, '#f2d06b');
    B.rect(c, 34, 318, 64, 9, '#2f587e');
    if (alt('jack')) {
      c.beginPath();
      c.moveTo(66, 318);
      c.bezierCurveTo(50, 300, 82, 292, 66, 272);
      c.strokeStyle = '#7d8a94';
      c.lineWidth = 5;
      c.stroke();
      B.circle(c, 66, 256, 19, '#f2c49b');
      B.poly(c, [[48, 244], [84, 244], [66, 210]], '#d95f7a');
      B.circle(c, 66, 208, 6, '#e8b13c');
      B.circle(c, 59, 254, 2.8, '#2c1e12');
      B.circle(c, 73, 254, 2.8, '#2c1e12');
      B.curve(c, 57, 263, 66, 270, 75, 263, '#b03a2e', 2.6);
      B.circle(c, 52, 262, 4.4, 'rgba(217,95,122,0.6)');
      B.circle(c, 80, 262, 4.4, 'rgba(217,95,122,0.6)');
      B.rrect(c, 100, 300, 30, 12, 6, '#8a5f33');
    } else {
      B.rrect(c, 30, 304, 72, 15, 6, '#2f587e');
      B.circle(c, 66, 311, 5, '#e8b13c');
      B.line(c, 98, 343, 116, 343, '#7d8a94', 4);
      B.circle(c, 120, 343, 7, '#c0392b');
    }
    // drum (difference: a drumstick goes missing)
    B.shadow(c, 158, 410, 44, 8, 0.2);
    B.ellipse(c, 158, 368, 40, 13, '#f6ecd4');
    B.rect(c, 118, 368, 80, 38, '#c0392b');
    B.ellipse(c, 158, 406, 40, 13, '#96281b');
    c.strokeStyle = '#f2d06b';
    c.lineWidth = 3;
    for (var di = 0; di < 5; di++) {
      var dx = 126 + di * 16;
      B.line(c, dx, 372, dx + 8, 402, '#f2d06b', 3);
      B.line(c, dx + 8, 372, dx, 402, '#f2d06b', 3);
    }
    B.ellipse(c, 158, 368, 40, 13, null);
    c.beginPath();
    c.ellipse(158, 368, 40, 13, 0, 0, Math.PI * 2);
    c.strokeStyle = '#8a5f33';
    c.lineWidth = 4;
    c.stroke();
    B.line(c, 128, 362, 104, 330, '#c9a87e', 5);
    B.circle(c, 102, 327, 7, '#e8dcc0');
    if (!alt('drumstick')) {
      B.line(c, 188, 362, 212, 332, '#c9a87e', 5);
      B.circle(c, 214, 329, 7, '#e8dcc0');
    }
    // alphabet blocks (difference: the middle letter changes)
    B.rect(c, 244, 346, 192, 10, '#8a5f33');
    B.rect(c, 254, 356, 10, 26, '#6e4a26');
    B.rect(c, 416, 356, 10, 26, '#6e4a26');
    var letters = ['N', alt('block') ? 'B' : 'E', 'A', 'R'];
    var blockCols = ['#d95f7a', '#2e7d6b', '#e8a13c', '#3d6e9e'];
    for (var bl = 0; bl < 4; bl++) {
      var bx2 = 252 + bl * 44;
      var by2 = bl % 2 === 0 ? 308 : 302;
      B.shadow(c, bx2 + 19, by2 + 42, 22, 5, 0.18);
      B.rrect(c, bx2, by2, 38, 38, 5, blockCols[bl]);
      B.rrect(c, bx2 + 5, by2 + 5, 28, 28, 4, '#fdf6e3');
      B.text(c, letters[bl], bx2 + 19, by2 + 20, 'bold 21px Georgia, serif', blockCols[bl]);
    }
    // toy train on the floor (difference: middle carriage repainted)
    B.shadow(c, 300, 448, 120, 9, 0.2);
    B.line(c, 196, 446, 428, 446, '#6e4a26', 4);
    for (var tie = 0; tie < 9; tie++) B.rect(c, 204 + tie * 26, 442, 14, 7, '#8a5f33');
    // locomotive
    B.rrect(c, 356, 398, 62, 34, 7, '#2e7d6b');
    B.rrect(c, 388, 372, 30, 30, 5, '#256a59');
    B.rrect(c, 394, 378, 18, 16, 3, '#bfe3f2');
    B.rect(c, 364, 378, 12, 22, '#33424f');
    B.ellipse(c, 370, 378, 10, 5, '#4a5a66');
    B.circle(c, 372, 438, 11, '#c0392b');
    B.circle(c, 404, 438, 11, '#c0392b');
    B.circle(c, 372, 438, 4, '#f2d06b');
    B.circle(c, 404, 438, 4, '#f2d06b');
    var puff2 = Math.sin((t || 0) * 2.4) * 3;
    B.ellipse(c, 366, 362 + puff2, 11, 8, 'rgba(255,255,255,0.75)');
    B.ellipse(c, 354, 348 - puff2, 14, 10, 'rgba(255,255,255,0.55)');
    // carriages
    var carCols = ['#e8a13c', alt('train') ? '#9b6bc9' : '#3d6e9e'];
    for (var car = 0; car < 2; car++) {
      var cx2 = 282 - car * 68;
      B.rrect(c, cx2, 402, 58, 30, 6, carCols[car]);
      B.rect(c, cx2, 402, 58, 8, 'rgba(255,255,255,0.3)');
      B.circle(c, cx2 + 14, 438, 10, '#33424f');
      B.circle(c, cx2 + 44, 438, 10, '#33424f');
      B.line(c, cx2 + 58, 424, cx2 + 68, 424, '#6e4a26', 4);
    }
    // striped ball (difference: stripe colour changes)
    B.shadow(c, 470, 448, 30, 7, 0.2);
    B.circle(c, 470, 420, 27, '#fdf6e3');
    c.save();
    c.beginPath();
    c.arc(470, 420, 27, 0, Math.PI * 2);
    c.clip();
    B.rect(c, 443, 404, 54, 11, alt('ball') ? '#2e7d6b' : '#c0392b');
    B.rect(c, 443, 426, 54, 11, '#3d6e9e');
    B.ellipse(c, 458, 406, 9, 6, 'rgba(255,255,255,0.65)', -0.6);
    c.restore();
    c.beginPath();
    c.arc(470, 420, 27, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(120,84,40,0.4)';
    c.lineWidth = 2;
    c.stroke();
    // rocking horse (difference: saddle changes colour)
    B.shadow(c, 472, 372, 56, 8, 0.2);
    c.beginPath();
    c.arc(472, 330, 58, Math.PI * 0.18, Math.PI * 0.82);
    c.strokeStyle = '#8a5f33';
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.stroke();
    B.line(c, 448, 344, 440, 368, '#a97644', 8);
    B.line(c, 498, 344, 506, 368, '#a97644', 8);
    B.ellipse(c, 472, 322, 40, 21, '#c98d54', -0.06);
    B.poly(c, [[500, 312], [526, 272], [542, 282], [518, 326]], '#c98d54');
    B.ellipse(c, 534, 284, 15, 10, '#d9a05e', 0.5);
    B.poly(c, [[520, 272], [516, 256], [528, 264]], '#a97644');
    B.circle(c, 530, 280, 3, '#2c1e12');
    B.curve(c, 500, 310, 488, 282, 502, 262, '#7d3b2e', 9);
    B.curve(c, 434, 316, 416, 330, 422, 352, '#7d3b2e', 8);
    B.rrect(c, 452, 300, 40, 17, 7, alt('saddle') ? '#2e7d6b' : '#c0392b');
    B.rect(c, 452, 312, 40, 5, '#e8b13c');
    B.line(c, 458, 338, 450, 362, '#b98a5a', 9);
    B.line(c, 492, 338, 500, 362, '#b98a5a', 9);
    // warm afternoon vignette
    B.rect(c, 0, 0, B.W, B.H, B.radial(c, 280, 220, 230, 470, [[0, 'rgba(255,240,210,0)'], [1, 'rgba(120,70,25,0.18)']]));
  }

  window.Scenes.push({
    id: 'workshop',
    name: 'The Toy Workshop',
    sub: 'Ten differences, and the jack-in-the-box is awake',
    grade: 'Expert',
    time: 250,
    paint: paintWorkshop,
    diffs: [
      { id: 'garland', x: 196, y: 84, r: 30, label: 'a garland star is missing' },
      { id: 'teddy', x: 92, y: 166, r: 34, label: "the teddy's bow changed colour" },
      { id: 'robot', x: 212, y: 104, r: 34, label: "the robot's light turned green" },
      { id: 'kite', x: 407, y: 188, r: 30, label: 'the kite lost a tail bow' },
      { id: 'jack', x: 66, y: 300, r: 42, label: 'the jack-in-the-box popped out' },
      { id: 'drumstick', x: 206, y: 342, r: 30, label: 'a drumstick went missing' },
      { id: 'block', x: 315, y: 321, r: 30, label: 'a block letter changed' },
      { id: 'train', x: 243, y: 417, r: 36, label: 'a carriage was repainted' },
      { id: 'ball', x: 470, y: 414, r: 32, label: "the ball's stripe changed" },
      { id: 'saddle', x: 472, y: 308, r: 34, label: "the horse's saddle changed" },
    ],
  });
})();
