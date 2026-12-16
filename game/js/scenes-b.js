// NEARLY! — scenes-b.js
// Scene painters 3-4: a snowy platform and an aquarium tunnel.
(function () {
  'use strict';
  var B = window.Brush;
  window.Scenes = window.Scenes || [];

  /* ------------------------------------------------------------------ */
  /* 3 · Winter Train Platform — 7 differences                           */
  /* ------------------------------------------------------------------ */

  function lamppost(c, x, y, h) {
    B.circle(c, x, y, 52, B.radial(c, x, y, 4, 52, [[0, 'rgba(255,214,140,0.55)'], [1, 'rgba(255,214,140,0)']]));
    B.rect(c, x - 3, y, 6, h, '#2c3440');
    B.poly(c, [[x - 13, y + 2], [x + 13, y + 2], [x + 8, y - 20], [x - 8, y - 20]], '#39424f');
    B.circle(c, x, y - 8, 8, '#ffd98a');
    B.poly(c, [[x - 14, y - 20], [x + 14, y - 20], [x, y - 32]], '#2c3440');
    B.ellipse(c, x, y - 26, 10, 4, '#eef3f8');
    B.ellipse(c, x, y + h + 4, 20, 5, 'rgba(30,40,60,0.25)');
  }

  function paintPlatform(c, alt, t) {
    // winter dusk sky
    B.rect(c, 0, 0, B.W, B.H, B.grad(c, 0, 0, 0, 330, [[0, '#2b3a5c'], [0.6, '#4a5f86'], [1, '#8fa3c4']]));
    B.speckle(c, 0, 0, B.W, 170, 307, 70, 'rgba(255,250,230,0.75)', 1.2);
    B.circle(c, 64, 52, 20, '#f3ecd8');
    B.circle(c, 72, 46, 17, '#33456a');
    // distant pines
    var rand = B.rng(313);
    for (var i = 0; i < 9; i++) {
      var px = 6 + i * 66 + rand() * 18;
      var ph = 74 + rand() * 46;
      var base = 238;
      B.poly(c, [[px, base - ph], [px - 20, base], [px + 20, base]], '#22334a');
      B.poly(c, [[px, base - ph], [px - 13, base - ph * 0.45], [px + 13, base - ph * 0.45]], '#2c425e');
      B.ellipse(c, px, base - ph + 6, 8, 4, 'rgba(238,243,248,0.8)');
    }
    // the train, waiting on the right
    B.shadow(c, 416, 356, 150, 12, 0.3);
    B.rrect(c, 272, 158, 288, 178, 16, '#37506b');
    B.rrect(c, 272, 158, 288, 26, 13, '#2c4258');
    B.ellipse(c, 416, 160, 144, 10, '#eef3f8');
    B.rect(c, 272, 292, 288, 10, '#c9862b');
    B.rect(c, 272, 302, 288, 34, '#2c4258');
    // carriage windows, warm inside
    for (var wIdx = 0; wIdx < 4; wIdx++) {
      var wx = 292 + wIdx * 68;
      B.rrect(c, wx, 196, 52, 66, 8, B.grad(c, wx, 196, wx, 262, [[0, '#ffe3a3'], [1, '#f7b95c']]));
      B.rect(c, wx + 24, 196, 4, 66, 'rgba(90,60,30,0.35)');
      B.ellipse(c, wx + 26, 196, 26, 5, 'rgba(255,255,255,0.35)');
    }
    // a passenger reading (difference: gone in the twin)
    if (!alt('passenger')) {
      B.circle(c, 386, 226, 13, '#5d4630');
      B.ellipse(c, 386, 254, 17, 13, '#7d3b2e');
      B.poly(c, [[368, 240], [386, 234], [386, 252], [368, 256]], '#f6ecd4');
      B.poly(c, [[404, 240], [386, 234], [386, 252], [404, 256]], '#efe0c0');
    }
    // hanging strap silhouettes in the other windows
    for (var sIdx = 0; sIdx < 3; sIdx++) {
      var sx = [318, 454, 522][sIdx];
      B.line(c, sx, 198, sx, 216, 'rgba(90,60,30,0.6)', 3);
      c.beginPath();
      c.arc(sx, 223, 7, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(90,60,30,0.6)';
      c.lineWidth = 3;
      c.stroke();
    }
    // door and wheels
    B.rrect(c, 524, 196, 30, 128, 6, '#2c4258');
    B.rrect(c, 529, 206, 20, 44, 5, '#ffe3a3');
    B.circle(c, 330, 348, 17, '#1c2733');
    B.circle(c, 330, 348, 7, '#5a6a7a');
    B.circle(c, 500, 348, 17, '#1c2733');
    B.circle(c, 500, 348, 7, '#5a6a7a');
    // steam curling from the front
    var puff = Math.sin((t || 0) * 1.3) * 4;
    B.ellipse(c, 276, 138, 20, 12, 'rgba(238,243,248,0.5)');
    B.ellipse(c, 252 + puff, 120, 26, 15, 'rgba(238,243,248,0.38)');
    B.ellipse(c, 222 - puff, 100, 32, 18, 'rgba(238,243,248,0.26)');
    // platform
    B.rect(c, 0, 352, B.W, 118, B.grad(c, 0, 352, 0, 470, [[0, '#dfe7f2'], [1, '#b9c8de']]));
    B.rect(c, 0, 352, B.W, 7, '#f4f8fc');
    B.speckle(c, 0, 360, B.W, 104, 337, 340, 'rgba(255,255,255,0.65)', 1.7);
    B.speckle(c, 0, 360, B.W, 104, 341, 170, 'rgba(110,135,175,0.20)', 1.9);
    // yellow safety line, half under snow
    for (var seg = 0; seg < 7; seg++) {
      B.rect(c, 12 + seg * 80, 372, 52, 6, 'rgba(217,164,65,0.75)');
    }
    // footprints wandering off
    var steps = [[150, 428], [176, 440], [204, 430], [232, 444], [262, 436]];
    for (var f = 0; f < steps.length; f++) {
      B.ellipse(c, steps[f][0], steps[f][1], 7, 3.6, 'rgba(110,135,175,0.4)', f % 2 ? 0.4 : -0.4);
    }
    // overhead station sign (difference: a letter drops out)
    B.rect(c, 196, 34, 7, 62, '#2c3440');
    B.rect(c, 356, 34, 7, 62, '#2c3440');
    B.rrect(c, 178, 92, 204, 44, 8, '#22334a');
    B.rrect(c, 183, 97, 194, 34, 6, '#2c425e');
    B.text(c, alt('sign') ? 'NORTHFELD' : 'NORTHFIELD', 280, 115, 'bold 25px Georgia, serif', '#f3e5b8');
    B.ellipse(c, 280, 93, 96, 6, '#eef3f8');
    // platform clock (difference: five minutes later in the twin)
    B.rect(c, 132, 128, 6, 84, '#2c3440');
    B.clock(c, 135, 108, 27, '#f6ecd4', '#22334a', alt('clock') ? 0.52 : 0.5, alt('clock') ? 0.72 : 0.63);
    B.ellipse(c, 135, 80, 24, 5, '#eef3f8');
    // signal gantry (difference: red becomes green)
    B.rect(c, 40, 150, 7, 202, '#2c3440');
    B.rrect(c, 30, 108, 27, 58, 7, '#1c2733');
    B.circle(c, 43, 124, 8.5, alt('signal') ? '#3a2a2a' : '#e0483e');
    if (!alt('signal')) B.circle(c, 43, 124, 15, B.radial(c, 43, 124, 3, 15, [[0, 'rgba(224,72,62,0.5)'], [1, 'rgba(224,72,62,0)']]));
    B.circle(c, 43, 148, 8.5, alt('signal') ? '#46c46a' : '#24382c');
    if (alt('signal')) B.circle(c, 43, 148, 15, B.radial(c, 43, 148, 3, 15, [[0, 'rgba(70,196,106,0.5)'], [1, 'rgba(70,196,106,0)']]));
    // bench with a waiting pigeon (difference: pigeon in the twin)
    B.shadow(c, 196, 402, 74, 8, 0.22);
    for (var slat = 0; slat < 3; slat++) {
      B.rect(c, 128, 318 + slat * 13, 136, 8, '#6e4a26');
    }
    B.rect(c, 128, 314, 136, 5, '#eef3f8');
    B.rect(c, 124, 362, 144, 9, '#7d5527');
    B.rect(c, 124, 360, 144, 4, '#eef3f8');
    B.rect(c, 136, 371, 9, 30, '#39424f');
    B.rect(c, 248, 371, 9, 30, '#39424f');
    if (alt('pigeon')) B.bird(c, 224, 344, 0.85, '#8fa3b8', '#5d7186', -1);
    // lampposts
    lamppost(c, 96, 238, 128);
    lamppost(c, 532, 222, 130);
    // snowman by the bench (difference: scarf changes colour)
    B.shadow(c, 84, 446, 30, 7, 0.2);
    B.circle(c, 84, 424, 24, '#f4f8fc');
    B.circle(c, 84, 388, 17, '#f8fbfe');
    B.circle(c, 84, 362, 12.5, '#ffffff');
    B.circle(c, 79, 359, 1.9, '#22334a');
    B.circle(c, 89, 359, 1.9, '#22334a');
    B.poly(c, [[84, 362], [84, 366], [98, 365]], '#e07b2f');
    B.rect(c, 70, 372, 28, 8, alt('scarf') ? '#2e7d6b' : '#c0392b');
    B.rect(c, 90, 378, 9, 22, alt('scarf') ? '#2e7d6b' : '#c0392b');
    B.line(c, 66, 390, 44, 374, '#6e4a26', 3.4);
    B.line(c, 102, 390, 122, 376, '#6e4a26', 3.4);
    B.circle(c, 84, 392, 2.6, '#22334a');
    B.circle(c, 84, 404, 2.6, '#22334a');
    // luggage waiting by the train (difference: an extra case in the twin)
    B.shadow(c, 452, 442, 56, 8, 0.22);
    B.rrect(c, 402, 398, 76, 44, 8, '#7d3b2e');
    B.rect(c, 402, 416, 76, 7, '#5d2b20');
    B.rect(c, 430, 398, 9, 44, '#c9a227');
    B.rrect(c, 424, 386, 32, 14, 6, null);
    c.strokeStyle = '#5d2b20';
    c.lineWidth = 5;
    c.stroke();
    if (alt('case')) {
      B.rrect(c, 486, 410, 56, 34, 7, '#2e5d50');
      B.rect(c, 486, 424, 56, 6, '#1f4238');
      B.rect(c, 508, 410, 8, 34, '#c9a227');
    }
    // falling snow, drifting with time
    var snow = B.rng(359);
    c.fillStyle = 'rgba(255,255,255,0.85)';
    for (var fl = 0; fl < 90; fl++) {
      var fx = (snow() * 620 + ((t || 0) * (8 + snow() * 10))) % 580 - 10;
      var fy = (snow() * 500 + (t || 0) * (16 + snow() * 22)) % 490 - 10;
      c.beginPath();
      c.arc(fx, fy, 1 + snow() * 2, 0, Math.PI * 2);
      c.fill();
    }
  }

  window.Scenes.push({
    id: 'platform',
    name: 'Winter Train Platform',
    sub: 'The 6:10 to Northfield, running almost on time',
    grade: 'Medium',
    time: 190,
    paint: paintPlatform,
    diffs: [
      { id: 'signal', x: 43, y: 136, r: 30, label: 'the signal turned green' },
      { id: 'sign', x: 280, y: 114, r: 52, label: 'the sign lost a letter' },
      { id: 'clock', x: 135, y: 108, r: 34, label: 'the clock jumped five minutes' },
      { id: 'passenger', x: 386, y: 232, r: 36, label: 'the reader left her seat' },
      { id: 'pigeon', x: 224, y: 342, r: 30, label: 'a pigeon joined the bench' },
      { id: 'scarf', x: 84, y: 380, r: 30, label: "the snowman's scarf changed" },
      { id: 'case', x: 514, y: 426, r: 36, label: 'an extra suitcase appeared' },
    ],
  });

  /* ------------------------------------------------------------------ */
  /* 4 · The Aquarium Tunnel — 8 differences                             */
  /* ------------------------------------------------------------------ */

  function seaweed(c, x, y, h, color, sway) {
    for (var i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(x + i * 9, y);
      c.bezierCurveTo(x + i * 9 + sway, y - h * 0.4, x + i * 9 - sway, y - h * 0.7, x + i * 9 + sway * 1.4, y - h);
      c.strokeStyle = color;
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.stroke();
    }
  }

  function jelly(c, x, y, s, bell, inner) {
    B.circle(c, x, y, 44 * s, B.radial(c, x, y, 4, 44 * s, [[0, 'rgba(255,200,230,0.20)'], [1, 'rgba(255,200,230,0)']]));
    c.beginPath();
    c.arc(x, y, 24 * s, Math.PI, 0);
    c.quadraticCurveTo(x + 24 * s, y + 12 * s, x + 12 * s, y + 10 * s);
    c.quadraticCurveTo(x, y + 16 * s, x - 12 * s, y + 10 * s);
    c.quadraticCurveTo(x - 24 * s, y + 12 * s, x - 24 * s, y);
    c.closePath();
    c.fillStyle = bell;
    c.fill();
    B.ellipse(c, x, y - 8 * s, 13 * s, 9 * s, inner);
    for (var i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(x + i * 9 * s, y + 12 * s);
      c.bezierCurveTo(x + i * 9 * s + 6 * s, y + 30 * s, x + i * 9 * s - 6 * s, y + 44 * s, x + i * 9 * s + 3 * s, y + 62 * s);
      c.strokeStyle = bell;
      c.lineWidth = 3.4 * s;
      c.lineCap = 'round';
      c.stroke();
    }
  }

  function paintAquarium(c, alt, t) {
    // deep water
    B.rect(c, 0, 0, B.W, B.H, B.grad(c, 0, 0, 0, 470, [[0, '#1d6f8e'], [0.45, '#155a7d'], [1, '#0b3a5c']]));
    // god rays
    for (var ray = 0; ray < 5; ray++) {
      var rx = 40 + ray * 118;
      B.poly(c, [[rx, 0], [rx + 44, 0], [rx + 96, 470], [rx + 18, 470]], 'rgba(190,235,250,0.07)');
    }
    B.speckle(c, 0, 0, B.W, B.H, 401, 240, 'rgba(220,245,255,0.16)', 1.4);
    // far reef silhouettes
    B.poly(c, [[0, 470], [0, 360], [70, 318], [150, 356], [210, 470]], 'rgba(8,44,70,0.55)');
    B.poly(c, [[560, 470], [560, 340], [486, 306], [410, 352], [360, 470]], 'rgba(8,44,70,0.5)');
    // sandy floor
    B.poly(c, [[0, 470], [0, 428], [140, 412], [300, 426], [440, 410], [560, 430], [560, 470]],
      B.grad(c, 0, 410, 0, 470, [[0, '#d9c491'], [1, '#b39b66']]));
    B.speckle(c, 0, 420, B.W, 46, 409, 200, 'rgba(120,96,52,0.25)', 1.8);
    // rocks and coral gardens
    B.ellipse(c, 88, 428, 74, 30, '#3d5a66');
    B.ellipse(c, 70, 414, 46, 22, '#4a6b78');
    B.ellipse(c, 478, 432, 80, 32, '#3d5a66');
    B.ellipse(c, 500, 416, 48, 22, '#4a6b78');
    var coralCols = ['#e8734a', '#d95f7a', '#e8a13c'];
    for (var ci = 0; ci < 3; ci++) {
      var cx = 44 + ci * 42;
      c.strokeStyle = coralCols[ci];
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx, 424); c.lineTo(cx, 388); c.stroke();
      c.beginPath(); c.moveTo(cx, 404); c.lineTo(cx - 16, 384); c.stroke();
      c.beginPath(); c.moveTo(cx, 398); c.lineTo(cx + 15, 376); c.stroke();
      B.circle(c, cx, 386, 5, coralCols[ci]);
      B.circle(c, cx - 16, 382, 4.4, coralCols[ci]);
      B.circle(c, cx + 15, 374, 4.4, coralCols[ci]);
    }
    // anemone puffs
    for (var ai = 0; ai < 4; ai++) {
      var ax = 452 + ai * 30;
      for (var tent = 0; tent < 7; tent++) {
        var ta = Math.PI + (tent / 6) * Math.PI;
        B.line(c, ax, 424, ax + Math.cos(ta) * 13, 424 + Math.sin(ta) * 13, '#9b6bc9', 3.4);
        B.circle(c, ax + Math.cos(ta) * 13, 424 + Math.sin(ta) * 13, 3, '#c39bd9');
      }
    }
    var sway = Math.sin((t || 0) * 1.1) * 5;
    seaweed(c, 168, 442, 96, '#2e7d5b', sway);
    seaweed(c, 402, 446, 78, '#35916a', -sway);
    seaweed(c, 26, 448, 64, '#2e7d5b', sway * 0.7);
    // starfish on the left rock (difference: it crawled away)
    if (!alt('starfish')) {
      B.star(c, 96, 404, 15, '#e8912f', 0.4);
      B.star(c, 96, 404, 8, '#f2a950', 0.4);
      B.speckle(c, 86, 394, 20, 20, 419, 12, 'rgba(255,240,210,0.7)', 1.2);
    }
    // treasure chest, half-buried (difference: lid open in the twin)
    B.shadow(c, 502, 452, 40, 8, 0.3);
    B.rrect(c, 470, 424, 64, 28, 5, '#6e4a26');
    B.rect(c, 470, 436, 64, 5, '#54381c');
    B.rect(c, 496, 424, 11, 28, '#c9a227');
    if (alt('chest')) {
      c.save();
      c.translate(470, 424);
      c.rotate(-0.62);
      B.rrect(c, 0, -17, 64, 17, 7, '#7d5527');
      B.rect(c, 26, -17, 11, 17, '#c9a227');
      c.restore();
      B.circle(c, 502, 420, 22, B.radial(c, 502, 420, 2, 22, [[0, 'rgba(255,220,120,0.75)'], [1, 'rgba(255,220,120,0)']]));
      B.speckle(c, 478, 412, 48, 12, 421, 18, '#ffd76e', 2.4);
    } else {
      B.rrect(c, 470, 407, 64, 18, 8, '#7d5527');
      B.rect(c, 496, 407, 11, 18, '#c9a227');
      B.rrect(c, 494, 420, 15, 14, 3, '#e8b13c');
      B.circle(c, 501, 427, 3, '#6e4a26');
    }
    // the turtle, cruising (difference: a star on its shell)
    var bob = Math.sin((t || 0) * 0.9) * 4;
    B.ellipse(c, 128, 158 + bob, 30, 11, '#4a7a52', 0.5);   // far flipper
    B.ellipse(c, 176, 140 + bob, 46, 30, '#5d8a5a');
    B.ellipse(c, 176, 134 + bob, 40, 25, '#6f9c66');
    c.strokeStyle = 'rgba(46,84,48,0.55)';
    c.lineWidth = 2.4;
    for (var sc = 0; sc < 3; sc++) {
      c.beginPath();
      c.ellipse(176, 134 + bob, 34 - sc * 10, 20 - sc * 6, 0, 0, Math.PI * 2);
      c.stroke();
    }
    for (var seg = 0; seg < 6; seg++) {
      var sa = (seg / 6) * Math.PI * 2;
      B.line(c, 176 + Math.cos(sa) * 12, 134 + bob + Math.sin(sa) * 8,
                176 + Math.cos(sa) * 36, 134 + bob + Math.sin(sa) * 22, 'rgba(46,84,48,0.4)', 2);
    }
    if (alt('turtle')) B.star(c, 176, 132 + bob, 13, '#f2d06b', 0.2);
    B.ellipse(c, 196, 162 + bob, 26, 10, '#4a7a52', -0.45); // near flipper
    B.circle(c, 226, 128 + bob, 13, '#7fae74');
    B.circle(c, 231, 124 + bob, 2.6, '#16202a');
    B.curve(c, 230, 133 + bob, 234, 135 + bob, 238, 132 + bob, '#3d6b42', 2);
    // jellyfish (difference: pink becomes violet)
    var jbob = Math.sin((t || 0) * 1.4 + 2) * 5;
    jelly(c, 458, 104 + jbob, 1, alt('jelly') ? 'rgba(155,107,201,0.75)' : 'rgba(232,140,180,0.75)',
          alt('jelly') ? 'rgba(195,155,217,0.8)' : 'rgba(248,190,215,0.8)');
    jelly(c, 66, 84 - jbob, 0.62, 'rgba(120,200,230,0.6)', 'rgba(190,235,250,0.7)');
    // clownfish pair by the anemones (difference: one stripe fewer)
    B.fish(c, 296, 238, 1, '#e8732f', '#d95f1e', 1, alt('clown') ? 2 : 3);
    B.fish(c, 348, 276, 0.72, '#e8912f', '#d97c1e', -1, 3);
    // blue tang and friends
    B.fish(c, 118, 262, 0.95, '#2f6fd0', '#f2d06b', 1, 0);
    B.fish(c, 452, 252, 0.8, '#3aa655', '#f2d06b', -1, 1, 'rgba(20,60,40,0.5)');
    // school of silver fish (difference: one swims off)
    var school = [[210, 74], [244, 62], [278, 76], [228, 96], [262, 92], [312, 64], [296, 98]];
    for (var fi = 0; fi < school.length; fi++) {
      if (alt('school') && fi === 5) continue;
      B.fish(c, school[fi][0], school[fi][1] + Math.sin((t || 0) * 2 + fi) * 2, 0.42, '#bcd6e2', '#8fb4c9', 1, 0);
    }
    // the ray gliding over the sand (difference: spots in the twin)
    var glide = Math.sin((t || 0) * 0.7) * 6;
    B.curve(c, 330, 368 + glide, 286, 386 + glide, 252, 378 + glide, '#5d7186', 4);
    B.poly(c, [[330, 352 + glide], [392, 330 + glide], [436, 356 + glide], [392, 384 + glide]], '#7d94a8');
    B.poly(c, [[330, 352 + glide], [392, 344 + glide], [436, 356 + glide], [392, 384 + glide]], '#93aabd');
    if (alt('ray')) {
      B.circle(c, 378, 352 + glide, 5, '#e8eef4');
      B.circle(c, 402, 362 + glide, 4, '#e8eef4');
      B.circle(c, 362, 362 + glide, 3.6, '#e8eef4');
      B.circle(c, 392, 344 + glide, 3.2, '#e8eef4');
    }
    B.circle(c, 420, 352 + glide, 3, '#16202a');
    // bubble column from the chest rocks (difference: extra bubbles)
    var bubbles = alt('bubbles') ? 9 : 5;
    for (var bi = 0; bi < bubbles; bi++) {
      var by = 398 - bi * 30 - ((t || 0) * 14 % 30);
      var bx = 408 + Math.sin(bi * 1.7 + (t || 0) * 2) * 6;
      B.circle(c, bx, by, 3.5 + (bi % 3) * 1.8, 'rgba(220,245,255,0.28)');
      c.beginPath();
      c.arc(bx, by, 3.5 + (bi % 3) * 1.8, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(220,245,255,0.65)';
      c.lineWidth = 1.4;
      c.stroke();
      B.circle(c, bx - 2, by - 2, 1.3, 'rgba(255,255,255,0.8)');
    }
    // tunnel arch silhouette framing the view
    c.beginPath();
    c.rect(0, 0, B.W, B.H);
    c.ellipse(280, 486, 330, 452, 0, 0, Math.PI * 2, true);
    c.fillStyle = 'rgba(6,26,42,0.88)';
    c.fill('evenodd');
    c.beginPath();
    c.ellipse(280, 486, 330, 452, 0, Math.PI * 1.08, Math.PI * 1.92);
    c.strokeStyle = 'rgba(150,210,235,0.35)';
    c.lineWidth = 4;
    c.stroke();
    // glass reflections
    B.poly(c, [[120, 0], [196, 0], [96, 470], [40, 470]], 'rgba(255,255,255,0.045)');
    B.poly(c, [[420, 0], [462, 0], [392, 470], [362, 470]], 'rgba(255,255,255,0.035)');
  }

  window.Scenes.push({
    id: 'aquarium',
    name: 'The Aquarium Tunnel',
    sub: 'Mind the glass; the turtle minds nothing',
    grade: 'Tricky',
    time: 210,
    paint: paintAquarium,
    diffs: [
      { id: 'turtle', x: 176, y: 136, r: 40, label: 'a star appeared on the shell' },
      { id: 'jelly', x: 458, y: 116, r: 40, label: 'the jellyfish changed colour' },
      { id: 'school', x: 312, y: 64, r: 28, label: 'a silver fish swam off' },
      { id: 'clown', x: 296, y: 238, r: 34, label: 'the clownfish lost a stripe' },
      { id: 'bubbles', x: 408, y: 300, r: 42, label: 'extra bubbles are rising' },
      { id: 'ray', x: 388, y: 356, r: 44, label: 'the ray gained spots' },
      { id: 'starfish', x: 96, y: 404, r: 30, label: 'the starfish crawled away' },
      { id: 'chest', x: 502, y: 420, r: 40, label: 'the chest lid sprang open' },
    ],
  });
})();
