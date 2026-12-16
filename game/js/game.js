// NEARLY! — game.js
// The gallery engine: screens (title / scene select / play / help), the
// hunt itself (click either picture, rings land on both), scoring with
// streaks and accuracy, hints, pause, persistence, particles, and the
// deterministic ?shot= poses used for the entry screenshots.
//
// Logical stage is 1280 x 720; the canvas backing store is 1.5x for crisp
// lines on retina displays. Panels are 560 x 470, exactly scene space.
(function () {
  'use strict';
  var B = window.Brush;
  var SCENES = window.Scenes;
  var W = 1280;
  var H = 720;
  var PANEL_Y = 126;
  var PANEL_X = [36, 684];
  var SAVE_KEY = 'nearly-save-v1';

  var canvas = document.getElementById('board');
  if (!canvas || !canvas.getContext) {
    document.body.className = 'no-canvas';
    return;
  }
  var ctx = canvas.getContext('2d');
  canvas.width = W * 1.5;
  canvas.height = H * 1.5;

  /* ---------------- persistence ---------------- */

  var save = { unlocked: 1, best: {}, muted: false, zen: false };
  try {
    var raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') save = Object.assign(save, parsed);
    }
  } catch (e) { /* private mode: play without saving */ }

  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
  }

  /* ---------------- state ---------------- */

  var screen = 'title'; // title | select | play
  var overlay = null;   // null | help | pause | complete | timeout
  var helpReturn = 'title';
  var sceneIdx = 0;
  var run = null;
  var hits = [];
  var hoverId = null;
  var particles = [];
  var confetti = [];
  var shotFreeze = false;
  var lastTickSecond = -1;
  var messageUntil = 0;
  var reticle = { panel: 0, x: 280, y: 235, visible: false };

  function freshRun(idx) {
    var scene = SCENES[idx];
    return {
      scene: scene,
      found: {},          // diffId -> timestamp found
      foundCount: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      misses: 0,
      hintsLeft: 3,
      hintsUsed: 0,
      flickersLeft: 2,
      flickerUntil: 0,
      timeLeft: scene.time,
      timeTotal: scene.time,
      hintId: null,
      hintUntil: 0,
      missMarks: [],      // {panel, x, y, at}
      message: 'Find ' + scene.diffs.length + ' differences. Click either picture.',
      finished: false,
      bonuses: null,
      stars: 0,
      grade: '',
      zen: !!save.zen,
    };
  }

  function startScene(idx) {
    sceneIdx = idx;
    run = freshRun(idx);
    screen = 'play';
    overlay = null;
    particles = [];
    confetti = [];
    lastTickSecond = -1;
    window.Sound.unlock();
    window.Sound.startPad();
  }

  function totalStars() {
    var n = 0;
    SCENES.forEach(function (s) {
      if (save.best[s.id]) n += save.best[s.id].stars || 0;
    });
    return n;
  }

  /* ---------------- hunt logic ---------------- */

  function panelPoint(panel, px, py) {
    return { x: px - PANEL_X[panel], y: py - PANEL_Y };
  }

  function guess(panel, px, py, now) {
    if (screen !== 'play' || overlay || !run || run.finished) return;
    var p = panelPoint(panel, px, py);
    if (p.x < 0 || p.y < 0 || p.x > B.W || p.y > B.H) return;
    var scene = run.scene;
    var best = null;
    var bestDist = Infinity;
    scene.diffs.forEach(function (d) {
      if (run.found[d.id]) return;
      var dist = Math.hypot(p.x - d.x, p.y - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    });
    if (best) {
      run.found[best.id] = now;
      run.foundCount++;
      run.streak++;
      run.bestStreak = Math.max(run.bestStreak, run.streak);
      var gained = 300 + Math.min(250, (run.streak - 1) * 50);
      run.score += gained;
      run.message = 'Found: ' + best.label + '  (+' + gained + ')';
      messageUntil = now + 2600;
      window.Sound.found(run.streak);
      burst(PANEL_X[0] + best.x, PANEL_Y + best.y, '#ffd76e');
      burst(PANEL_X[1] + best.x, PANEL_Y + best.y, '#ffd76e');
      if (run.hintId === best.id) run.hintId = null;
      if (run.foundCount >= scene.diffs.length) finishScene(now);
    } else {
      run.misses++;
      run.streak = 0;
      run.score = Math.max(0, run.score - 75);
      if (!run.zen) run.timeLeft = Math.max(0, run.timeLeft - 5);
      run.missMarks.push({ panel: panel, x: p.x, y: p.y, at: now });
      run.message = run.zen ? 'Not there — 75 points gone, but time is kind here.' : 'Not there — 75 points and 5 seconds gone.';
      messageUntil = now + 2200;
      window.Sound.miss();
      if (run.timeLeft <= 0) timeOut();
    }
  }

  function useHint(now) {
    if (screen !== 'play' || overlay || !run || run.finished) return;
    if (run.hintsLeft <= 0) {
      run.message = 'No hints left — trust your eyes.';
      messageUntil = now + 2000;
      return;
    }
    var remaining = run.scene.diffs.filter(function (d) { return !run.found[d.id]; });
    if (!remaining.length) return;
    var pick = remaining[Math.floor(Math.random() * remaining.length)];
    run.hintsLeft--;
    run.hintsUsed++;
    run.score = Math.max(0, run.score - 150);
    run.hintId = pick.id;
    run.hintUntil = now + 2800;
    run.message = 'The curator coughs near one difference… (−150)';
    messageUntil = now + 2400;
    window.Sound.hint();
  }

  // The flicker comparator: the twin strobes over the original for a
  // moment, so changed details appear to jump. Two charges per scene.
  function useFlicker(now) {
    if (screen !== 'play' || overlay || !run || run.finished) return;
    if (run.flickersLeft <= 0) {
      run.message = 'No flicker charges left — compare by eye.';
      messageUntil = now + 2000;
      return;
    }
    run.flickersLeft--;
    run.flickerUntil = now + 1700;
    run.message = 'Flicker! Watch what jumps in the original.';
    messageUntil = now + 2000;
    window.Sound.flicker();
  }

  function finishScene(now) {
    run.finished = true;
    var accuracy = Math.round(500 * run.foundCount / Math.max(1, run.foundCount + run.misses));
    var timeBonus = run.zen ? 0 : Math.round(run.timeLeft) * 5;
    run.bonuses = { accuracy: accuracy, time: timeBonus, total: run.score + accuracy + timeBonus };
    run.stars = (run.misses <= 2 && run.hintsUsed <= 1) ? 3 : (run.misses <= 6 ? 2 : 1);
    run.grade = (run.stars === 3 && run.misses === 0 && run.hintsUsed === 0) ? 'S'
      : run.stars === 3 ? 'A' : run.stars === 2 ? 'B' : 'C';
    var prev = save.best[run.scene.id];
    if (!prev || run.bonuses.total > prev.score) {
      save.best[run.scene.id] = { score: run.bonuses.total, stars: Math.max(run.stars, prev ? prev.stars : 0) };
    } else if (run.stars > prev.stars) {
      prev.stars = run.stars;
    }
    save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, sceneIdx + 2));
    persist();
    overlay = 'complete';
    window.Sound.complete(run.stars);
    for (var i = 0; i < 130; i++) {
      confetti.push({
        x: 180 + Math.random() * 920,
        y: -30 - Math.random() * 220,
        vx: (Math.random() - 0.5) * 60,
        vy: 90 + Math.random() * 130,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 7,
        w: 6 + Math.random() * 7,
        color: ['#ffd76e', '#d95f7a', '#2e7d6b', '#3d6e9e', '#e8b13c'][i % 5],
        at: now,
      });
    }
  }

  function timeOut() {
    if (!run || run.finished) return;
    run.finished = true;
    overlay = 'timeout';
    window.Sound.fail();
  }

  function burst(x, y, color) {
    for (var i = 0; i < 22; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 40 + Math.random() * 150;
      particles.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 50,
        life: 0.65 + Math.random() * 0.4,
        age: 0,
        r: 2 + Math.random() * 3.2,
        color: i % 4 === 0 ? '#fff3c9' : color,
      });
    }
  }

  /* ---------------- drawing helpers ---------------- */

  function wall(t) {
    B.rect(ctx, 0, 0, W, H, B.grad(ctx, 0, 0, 0, H, [[0, '#2e2318'], [0.72, '#241b12'], [1, '#1a130c']]));
    B.speckle(ctx, 0, 0, W, H, 911, 500, 'rgba(232,197,135,0.035)', 1.6);
    var glow = B.radial(ctx, W / 2, 300, 120, 760, [[0, 'rgba(255,214,140,0.10)'], [1, 'rgba(255,214,140,0)']]);
    B.rect(ctx, 0, 0, W, H, glow);
    // dust motes turning slowly in the gallery light
    var motes = B.rng(1207);
    for (var i = 0; i < 42; i++) {
      var mx = (motes() * W + Math.sin((t || 0) * 0.22 + i * 2.1) * 26 + W) % W;
      var my = (motes() * H + (t || 0) * (3 + motes() * 5)) % H;
      B.circle(ctx, mx, my, 0.9 + motes() * 1.7, 'rgba(255,232,190,' + (0.05 + motes() * 0.10).toFixed(3) + ')');
    }
  }

  function button(id, x, y, w, h, label, opts) {
    opts = opts || {};
    var hover = hoverId === id && !opts.disabled;
    var fill = opts.disabled ? '#4a4034' : (opts.primary ? (hover ? '#e8b13c' : '#d9a441') : (hover ? '#4d3d2a' : '#3a2e20'));
    B.rrect(ctx, x, y, w, h, 10, fill);
    ctx.strokeStyle = opts.primary ? '#f2d06b' : 'rgba(232,197,135,0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    B.text(ctx, label, x + w / 2, y + h / 2 + 1,
      (opts.primary ? 'bold ' : '') + (opts.fontSize || 17) + 'px Georgia, serif',
      opts.disabled ? '#8a7a62' : (opts.primary ? '#33240e' : '#f3e5c3'));
    if (!opts.disabled) hits.push({ id: id, x: x, y: y, w: w, h: h, action: opts.action });
  }

  function plate(x, y, w, label) {
    B.rrect(ctx, x, y, w, 26, 6, '#17110b');
    ctx.strokeStyle = 'rgba(232,197,135,0.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    B.text(ctx, label, x + w / 2, y + 14, 'bold 13px Verdana, sans-serif', '#e8c587');
  }

  // Paint one framed picture. variant: 0 original, 1 twin.
  function drawPanel(panel, t, now, opts) {
    opts = opts || {};
    var x = PANEL_X[panel];
    var y = PANEL_Y;
    // frame
    B.rrect(ctx, x - 9, y - 9, B.W + 18, B.H + 18, 14, '#4a3520');
    B.rrect(ctx, x - 9, y - 9, B.W + 18, B.H + 18, 14, null);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    B.rrect(ctx, x - 3, y - 3, B.W + 6, B.H + 6, 10, '#17110b');
    ctx.save();
    B.rrect(ctx, x, y, B.W, B.H, 7, null);
    ctx.clip();
    ctx.translate(x, y);
    var scene = run.scene;
    var strobing = panel === 0 && now < run.flickerUntil && Math.floor(now / 210) % 2 === 1;
    scene.paint(ctx, (panel === 1 || strobing) ? function () { return true; } : function () { return false; }, t);
    if (panel === 0 && now < run.flickerUntil) {
      B.rect(ctx, 0, 0, B.W, 30, 'rgba(23,17,11,0.72)');
      B.text(ctx, '✦ FLICKER — the twin, strobing ✦', B.W / 2, 16, 'bold 14px Verdana, sans-serif', '#ffd76e');
    }
    if (reticle.visible && reticle.panel === panel && screen === 'play' && !overlay) {
      ctx.beginPath();
      ctx.arc(reticle.x, reticle.y, 20, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,243,201,0.95)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(reticle.x, reticle.y, 24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(60,40,15,0.7)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      B.line(ctx, reticle.x - 30, reticle.y, reticle.x - 12, reticle.y, 'rgba(255,243,201,0.95)', 2.6);
      B.line(ctx, reticle.x + 12, reticle.y, reticle.x + 30, reticle.y, 'rgba(255,243,201,0.95)', 2.6);
      B.line(ctx, reticle.x, reticle.y - 30, reticle.x, reticle.y - 12, 'rgba(255,243,201,0.95)', 2.6);
      B.line(ctx, reticle.x, reticle.y + 12, reticle.x, reticle.y + 30, 'rgba(255,243,201,0.95)', 2.6);
      B.circle(ctx, reticle.x, reticle.y, 2.6, '#ffd76e');
    }
    // hint halo
    if (run.hintId && now < run.hintUntil) {
      var hd = scene.diffs.filter(function (d) { return d.id === run.hintId; })[0];
      if (hd) {
        var pulse = 0.65 + 0.35 * Math.sin(now / 160);
        B.circle(ctx, hd.x, hd.y, hd.r + 16, B.radial(ctx, hd.x, hd.y, 4, hd.r + 16,
          [[0, 'rgba(255,215,110,0)'], [0.75, 'rgba(255,215,110,' + (0.20 * pulse).toFixed(3) + ')'], [1, 'rgba(255,215,110,0)']]));
        ctx.beginPath();
        ctx.arc(hd.x, hd.y, hd.r + 4 + Math.sin(now / 160) * 3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,215,110,' + (0.85 * pulse).toFixed(3) + ')';
        ctx.lineWidth = 3;
        ctx.setLineDash([9, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // found rings on both pictures
    scene.diffs.forEach(function (d) {
      var at = run.found[d.id];
      if (!at) return;
      var age = Math.min(1, (now - at) / 380);
      var scale = 1.55 - 0.55 * (1 - Math.pow(1 - age, 3));
      var r = (d.r + 5) * scale;
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,215,110,0.95)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(160,105,20,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
      // tick badge at the ring's shoulder
      var bx = d.x + r * 0.72;
      var by = d.y - r * 0.72;
      B.circle(ctx, bx, by, 11, '#2e7d5b');
      ctx.beginPath();
      ctx.arc(bx, by, 11, 0, Math.PI * 2);
      ctx.strokeStyle = '#fdf6e3';
      ctx.lineWidth = 2;
      ctx.stroke();
      B.line(ctx, bx - 5, by, bx - 1.5, by + 4, '#fdf6e3', 2.8);
      B.line(ctx, bx - 1.5, by + 4, bx + 5.5, by - 4.5, '#fdf6e3', 2.8);
    });
    // miss marks
    run.missMarks = run.missMarks.filter(function (m) { return now - m.at < 750; });
    run.missMarks.forEach(function (m) {
      if (m.panel !== panel) return;
      var fade = 1 - (now - m.at) / 750;
      ctx.strokeStyle = 'rgba(224,72,62,' + fade.toFixed(3) + ')';
      ctx.lineWidth = 4.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(m.x - 11, m.y - 11);
      ctx.lineTo(m.x + 11, m.y + 11);
      ctx.moveTo(m.x + 11, m.y - 11);
      ctx.lineTo(m.x - 11, m.y + 11);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(m.x, m.y, 17 + (1 - fade) * 9, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(224,72,62,' + (fade * 0.55).toFixed(3) + ')';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });
    ctx.restore();
    if (!opts.noPlate) {
      plate(x + B.W / 2 - 74, y + 12, 148, panel === 0 ? 'THE ORIGINAL' : 'THE TWIN');
    }
  }

  function drawThumbnail(scene, x, y, w, h, t) {
    ctx.save();
    B.rrect(ctx, x, y, w, h, 8, null);
    ctx.clip();
    ctx.translate(x, y);
    var scale = w / B.W;
    ctx.translate(0, (h - B.H * scale) / 2);
    ctx.scale(scale, scale);
    scene.paint(ctx, function () { return false; }, t);
    ctx.restore();
    B.rrect(ctx, x, y, w, h, 8, null);
    ctx.strokeStyle = 'rgba(232,197,135,0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  function starsRow(x, y, earned, size, gap) {
    for (var i = 0; i < 3; i++) {
      B.star(ctx, x + i * (gap || 30), y, size || 13, i < earned ? '#ffd76e' : 'rgba(200,180,150,0.28)');
      if (i < earned) B.star(ctx, x + i * (gap || 30), y - 2, (size || 13) * 0.45, '#fff3c9');
    }
  }

  /* ---------------- screens ---------------- */

  function drawTitle(t, now) {
    wall(t);
    B.text(ctx, 'THE GALLERY OF ALMOSTS PRESENTS', W / 2, 62, 'bold 15px Verdana, sans-serif', '#c9a86a');
    B.text(ctx, 'NEARLY!', W / 2, 132, 'bold 96px Georgia, serif', '#f3e5c3');
    B.text(ctx, 'Six scenes, each hung twice. One of them is lying.', W / 2, 190, 'italic 23px Georgia, serif', '#d9c49a');
    // twin preview panels (market), a few rings already found
    if (!run) { sceneIdx = 0; run = freshRun(0); }
    var keep = run;
    var preview = freshRun(0);
    preview.found = { sun: now - 900, awning: now - 900, bow: now - 900 };
    preview.foundCount = 3;
    run = preview;
    ctx.save();
    ctx.translate(196, 232);
    ctx.scale(0.72, 0.72);
    ctx.translate(-PANEL_X[0], -PANEL_Y);
    drawPanel(0, t, now, { noPlate: true });
    ctx.restore();
    ctx.save();
    ctx.translate(684, 232);
    ctx.scale(0.72, 0.72);
    ctx.translate(-PANEL_X[1], -PANEL_Y);
    drawPanel(1, t, now, { noPlate: true });
    ctx.restore();
    run = keep;
    B.text(ctx, '3 found · 2 still hiding — in the real hunt, that counter is yours', W / 2, 596, 'italic 17px Georgia, serif', '#b8a27c');
    button('play', W / 2 - 270, 624, 250, 56, 'Enter the gallery', { primary: true, fontSize: 21, action: function () { screen = 'select'; } });
    button('help', W / 2 + 20, 624, 250, 56, 'How to play', { fontSize: 19, action: function () { helpReturn = 'title'; overlay = 'help'; } });
    if (totalStars() > 0) {
      B.text(ctx, 'Your collection so far: ' + totalStars() + ' of ' + SCENES.length * 3 + ' stars', W / 2, 700, '15px Georgia, serif', '#c9a86a');
    }
  }

  function drawSelect(t, now) {
    wall(t);
    B.text(ctx, 'CHOOSE A SCENE', W / 2, 54, 'bold 34px Georgia, serif', '#f3e5c3');
    B.text(ctx, 'Scenes unlock in order. Every twin hides a few more lies than the last.', W / 2, 88, 'italic 18px Georgia, serif', '#d9c49a');
    var cardW = 392;
    var cardH = 252;
    var gapX = 24;
    var gapY = 22;
    var startX = (W - cardW * 3 - gapX * 2) / 2;
    var startY = 118;
    SCENES.forEach(function (scene, i) {
      var col = i % 3;
      var row = Math.floor(i / 3);
      var x = startX + col * (cardW + gapX);
      var y = startY + row * (cardH + gapY);
      var locked = i + 1 > save.unlocked;
      var hover = hoverId === 'scene-' + i && !locked;
      B.rrect(ctx, x, y, cardW, cardH, 14, hover ? '#3d2f1f' : '#2e2318');
      ctx.strokeStyle = hover ? '#e8c587' : 'rgba(232,197,135,0.35)';
      ctx.lineWidth = hover ? 2.4 : 1.4;
      ctx.stroke();
      drawThumbnail(scene, x + 16, y + 14, cardW - 32, 150, 1.4 + i);
      B.text(ctx, (i + 1) + ' · ' + scene.name, x + 20, y + 188, 'bold 20px Georgia, serif', '#f3e5c3', 'left');
      B.text(ctx, scene.diffs.length + ' differences · ' + scene.grade + ' · ' + Math.floor(scene.time / 60) + ':' + String(scene.time % 60).padStart(2, '0'),
        x + 20, y + 216, '15px Verdana, sans-serif', '#c9b18a', 'left');
      var best = save.best[scene.id];
      if (best) {
        starsRow(x + cardW - 96, y + 188, best.stars, 12, 27);
        B.text(ctx, 'best ' + best.score.toLocaleString('en-US'), x + cardW - 20, y + 216, '14px Verdana, sans-serif', '#c9a86a', 'right');
      }
      if (locked) {
        B.rrect(ctx, x, y, cardW, cardH, 14, 'rgba(18,13,8,0.72)');
        B.text(ctx, '🔒', x + cardW / 2, y + 86, '40px Georgia, serif', '#e8c587');
        B.text(ctx, 'Finish the previous scene to unlock', x + cardW / 2, y + 130, 'italic 16px Georgia, serif', '#d9c49a');
      } else {
        hits.push({ id: 'scene-' + i, x: x, y: y, w: cardW, h: cardH, action: function () { startScene(i); } });
      }
    });
    button('back', 36, 656, 150, 46, '← Title', { action: function () { screen = 'title'; } });
    button('zen', 202, 656, 300, 46, save.zen ? '☯ Zen mode: ON (no clock)' : '☯ Zen mode: off', {
      action: function () { save.zen = !save.zen; persist(); },
    });
    B.text(ctx, totalStars() + ' / ' + SCENES.length * 3 + ' stars collected', W - 36, 680, '16px Georgia, serif', '#c9a86a', 'right');
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }

  function drawPlay(t, now) {
    wall(t);
    var scene = run.scene;
    // header: logo + scene, counter pill, score
    B.text(ctx, 'NEARLY!', 36, 36, 'bold 27px Georgia, serif', '#f3e5c3', 'left');
    B.text(ctx, (sceneIdx + 1) + ' · ' + scene.name, 36, 66, 'italic 17px Georgia, serif', '#d9c49a', 'left');
    // found counter, big and central
    var pillW = 340;
    B.rrect(ctx, W / 2 - pillW / 2, 14, pillW, 58, 16, '#17110b');
    ctx.strokeStyle = 'rgba(232,197,135,0.6)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    B.text(ctx, 'FOUND  ' + run.foundCount + ' / ' + scene.diffs.length, W / 2, 36, 'bold 29px Georgia, serif', '#ffd76e');
    var pipGap = 26;
    var pipStart = W / 2 - ((scene.diffs.length - 1) * pipGap) / 2;
    scene.diffs.forEach(function (d, i) {
      var found = !!run.found[d.id];
      B.circle(ctx, pipStart + i * pipGap, 60, 7, found ? '#ffd76e' : 'rgba(220,200,165,0.25)');
      if (found) B.circle(ctx, pipStart + i * pipGap, 60, 3, '#8a5f14');
    });
    B.text(ctx, 'SCORE', W - 196, 28, 'bold 13px Verdana, sans-serif', '#c9a86a', 'right');
    B.text(ctx, run.score.toLocaleString('en-US'), W - 196, 56, 'bold 30px Georgia, serif', '#f3e5c3', 'right');
    button('mute', W - 168, 16, 56, 52, save.muted ? '🔇' : '🔊', { fontSize: 22, action: toggleMute });
    button('pause', W - 100, 16, 64, 52, '❚❚', { fontSize: 19, action: function () { if (!run.finished) overlay = 'pause'; } });
    // message line + timer
    B.text(ctx, run.message, W / 2, 96, 'italic 18px Georgia, serif',
      now < messageUntil ? '#ffe9b8' : '#b8a27c');
    var frac = run.zen ? 1 : Math.max(0, run.timeLeft / run.timeTotal);
    var barX = 36;
    var barW = 238;
    B.rrect(ctx, barX, 86, barW, 14, 7, 'rgba(0,0,0,0.45)');
    var urgent = run.timeLeft <= 20;
    B.rrect(ctx, barX, 86, Math.max(14, barW * frac), 14, 7, run.zen ? '#9b8ec9' : urgent ? '#e0483e' : '#7fb069');
    B.text(ctx, run.zen ? '☯ zen' : '⏱ ' + fmtTime(run.timeLeft), barX + barW + 14, 94, 'bold 19px Verdana, sans-serif', urgent && !run.zen ? '#ff9d94' : '#d9c49a', 'left');
    var remain = scene.diffs.length - run.foundCount;
    B.text(ctx, remain === 0 ? 'All found!' : remain + ' still hiding', W - 36, 94, 'italic 18px Georgia, serif', '#d9c49a', 'right');

    drawPanel(0, t, now);
    drawPanel(1, t, now);

    // bottom controls
    var by = 622;
    button('hint', 36, by, 196, 54, '💡 Hint × ' + run.hintsLeft, {
      disabled: run.hintsLeft <= 0 || run.finished,
      action: function () { useHint(performance.now()); },
    });
    button('flicker', 246, by, 216, 54, '✦ Flicker × ' + run.flickersLeft, {
      disabled: run.flickersLeft <= 0 || run.finished,
      action: function () { useFlicker(performance.now()); },
    });
    button('restart', 476, by, 176, 54, '↻ Restart', { action: function () { startScene(sceneIdx); } });
    button('scenes', 666, by, 196, 54, '▦ All scenes', { action: function () { screen = 'select'; overlay = null; } });
    button('help2', 876, by, 156, 54, '? Help', { action: function () { helpReturn = 'play'; overlay = 'help'; } });
    if (run.streak >= 2) {
      B.text(ctx, '🔥 streak × ' + run.streak, 1050, by + 28, 'bold 21px Georgia, serif', '#ffb35c', 'left');
    }
    B.text(ctx, 'misses ' + run.misses, W - 36, by + 28, '16px Verdana, sans-serif', '#a68f68', 'right');
    B.text(ctx, 'H hint · F flicker · arrows + Enter aim · P pause · R restart · M mute', W / 2, 698, '13px Verdana, sans-serif', 'rgba(201,177,138,0.55)');
  }

  function dim(alpha) {
    B.rect(ctx, 0, 0, W, H, 'rgba(14,10,6,' + alpha + ')');
  }

  function card(x, y, w, h) {
    B.rrect(ctx, x, y, w, h, 18, '#2e2318');
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    B.rrect(ctx, x + 7, y + 7, w - 14, h - 14, 13, null);
    ctx.strokeStyle = 'rgba(232,197,135,0.3)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  function drawHelp() {
    dim(0.72);
    var w = 700;
    var h = 596;
    var x = (W - w) / 2;
    var y = (H - h) / 2;
    card(x, y, w, h);
    B.text(ctx, 'How to play', W / 2, y + 56, 'bold 36px Georgia, serif', '#f3e5c3');
    var lines = [
      ['👀  Two pictures, one lie at a time', 'Each scene hangs twice: the original and its twin.'],
      ['', 'The twin hides a set of small changes — a repainted'],
      ['', 'awning, a missing lantern, a cat in a bow.'],
      ['🖱  Click either picture', 'Spot a difference and click it in EITHER picture;'],
      ['', 'gold rings mark it on both, and the counter climbs.'],
      ['⏱  Mind the clock', 'Wrong clicks cost 75 points and 5 seconds.'],
      ['', 'Finds in a row build a streak worth bonus points.'],
      ['💡  Ask the curator', 'Three hints per scene (−150 each) halo one hiding'],
      ['', 'difference. Finish fast and clean for three stars.'],
      ['✦  Flicker comparator', 'Twice per scene the twin strobes over the original'],
      ['', 'so changed details jump. Press F or the button.'],
      ['☯  Zen mode', 'Toggle it on the scene-select screen: no clock,'],
      ['', 'no time penalty — just you and the twin.'],
      ['⌨  Keys', 'H hint · F flicker · P pause · R restart · M mute.'],
      ['', 'Arrow keys aim a reticle, Tab swaps picture,'],
      ['', 'Enter guesses where it points.'],
    ];
    var ly = y + 112;
    lines.forEach(function (pair) {
      if (pair[0]) {
        B.text(ctx, pair[0], x + 64, ly, 'bold 19px Georgia, serif', '#ffd76e', 'left');
        ly += 27;
      }
      B.text(ctx, pair[1], x + 64, ly, '17px Georgia, serif', '#e6d5b3', 'left');
      ly += 25;
    });
    button('help-close', W / 2 - 110, y + h - 76, 220, 52, 'Back to the hunt', {
      primary: true,
      action: function () { overlay = null; if (helpReturn === 'title') screen = 'title'; },
    });
  }

  function drawPause() {
    dim(0.66);
    var w = 460;
    var h = 380;
    var x = (W - w) / 2;
    var y = (H - h) / 2;
    card(x, y, w, h);
    B.text(ctx, 'Paused', W / 2, y + 66, 'bold 40px Georgia, serif', '#f3e5c3');
    B.text(ctx, 'The twin waits. It is very patient.', W / 2, y + 108, 'italic 17px Georgia, serif', '#d9c49a');
    button('resume', W / 2 - 140, y + 140, 280, 54, 'Resume', { primary: true, action: function () { overlay = null; } });
    button('pause-restart', W / 2 - 140, y + 208, 280, 54, 'Restart scene', { action: function () { startScene(sceneIdx); } });
    button('pause-scenes', W / 2 - 140, y + 276, 280, 54, 'All scenes', { action: function () { screen = 'select'; overlay = null; } });
  }

  function drawComplete(now) {
    dim(0.55);
    var w = 620;
    var h = 520;
    var x = (W - w) / 2;
    var y = (H - h) / 2;
    card(x, y, w, h);
    B.text(ctx, 'Scene complete!', W / 2, y + 58, 'bold 40px Georgia, serif', '#f3e5c3');
    B.text(ctx, run.scene.name + ' — every lie found', W / 2, y + 96, 'italic 18px Georgia, serif', '#d9c49a');
    starsRow(W / 2 - 56, y + 146, run.stars, 26, 56);
    if (run.grade) {
      ctx.save();
      ctx.translate(x + w - 92, y + 138);
      ctx.rotate(0.16);
      B.circle(ctx, 0, 0, 34, 'rgba(176,58,46,0.92)');
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253,246,227,0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
      B.text(ctx, run.grade, 0, 2, 'bold 36px Georgia, serif', '#fdf6e3');
      ctx.restore();
      B.text(ctx, 'curator grade', x + w - 92, y + 188, 'italic 13px Georgia, serif', '#c9a86a');
    }
    var rows = [
      ['Hunt score', run.score.toLocaleString('en-US')],
      ['Accuracy bonus (' + run.misses + (run.misses === 1 ? ' miss' : ' misses') + ')', '+' + run.bonuses.accuracy.toLocaleString('en-US')],
      [run.zen ? 'Time bonus (zen: no clock)' : 'Time bonus (' + fmtTime(run.timeLeft) + ' to spare)', '+' + run.bonuses.time.toLocaleString('en-US')],
      ['Best streak', '× ' + run.bestStreak],
    ];
    var ly = y + 204;
    rows.forEach(function (row) {
      B.text(ctx, row[0], x + 80, ly, '18px Georgia, serif', '#e6d5b3', 'left');
      B.text(ctx, row[1], x + w - 80, ly, 'bold 18px Georgia, serif', '#f3e5c3', 'right');
      ly += 36;
    });
    B.line(ctx, x + 80, ly - 12, x + w - 80, ly - 12, 'rgba(232,197,135,0.4)', 1.6);
    B.text(ctx, 'Total', x + 80, ly + 16, 'bold 24px Georgia, serif', '#ffd76e', 'left');
    B.text(ctx, run.bonuses.total.toLocaleString('en-US'), x + w - 80, ly + 16, 'bold 30px Georgia, serif', '#ffd76e', 'right');
    var isLast = sceneIdx >= SCENES.length - 1;
    if (isLast) {
      B.text(ctx, '🏆 The whole gallery, unmasked: ' + totalStars() + ' / ' + SCENES.length * 3 + ' stars', W / 2, ly + 58, 'italic 18px Georgia, serif', '#ffe9b8');
    }
    var by = y + h - 82;
    if (!isLast) {
      button('next', W / 2 - 300, by, 270, 56, 'Next scene →', { primary: true, fontSize: 20, action: function () { startScene(sceneIdx + 1); } });
    } else {
      button('next', W / 2 - 300, by, 270, 56, '▦ All scenes', { primary: true, fontSize: 20, action: function () { screen = 'select'; overlay = null; } });
    }
    button('replay', W / 2 - 10, by, 190, 56, '↻ Replay', { action: function () { startScene(sceneIdx); } });
    button('complete-scenes', W / 2 + 196, by, 104, 56, '▦', { fontSize: 22, action: function () { screen = 'select'; overlay = null; } });
  }

  function drawTimeout() {
    dim(0.66);
    var w = 540;
    var h = 400;
    var x = (W - w) / 2;
    var y = (H - h) / 2;
    card(x, y, w, h);
    B.text(ctx, 'Time!', W / 2, y + 66, 'bold 42px Georgia, serif', '#f3e5c3');
    var remain = run.scene.diffs.length - run.foundCount;
    B.text(ctx, 'You found ' + run.foundCount + ' of ' + run.scene.diffs.length + ' — ' +
      remain + (remain === 1 ? ' difference' : ' differences') + ' still hiding.', W / 2, y + 116, '18px Georgia, serif', '#e6d5b3');
    B.text(ctx, 'The twin keeps its secrets… this time.', W / 2, y + 148, 'italic 17px Georgia, serif', '#d9c49a');
    button('retry', W / 2 - 140, y + 186, 280, 56, 'Try again', { primary: true, action: function () { startScene(sceneIdx); } });
    button('timeout-scenes', W / 2 - 140, y + 258, 280, 56, 'All scenes', { action: function () { screen = 'select'; overlay = null; } });
  }

  /* ---------------- particles & confetti ---------------- */

  function stepFx(dt, now) {
    particles = particles.filter(function (p) { return p.age < p.life; });
    particles.forEach(function (p) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      var fade = 1 - p.age / p.life;
      B.circle(ctx, p.x, p.y, p.r * fade + 0.4, p.color);
    });
    confetti = confetti.filter(function (cf) { return cf.y < H + 40; });
    confetti.forEach(function (cf) {
      cf.x += cf.vx * dt + Math.sin(now / 300 + cf.rot) * 30 * dt;
      cf.y += cf.vy * dt;
      cf.rot += cf.vr * dt;
      ctx.save();
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      B.rect(ctx, -cf.w / 2, -cf.w / 4, cf.w, cf.w / 2, cf.color);
      ctx.restore();
    });
  }

  /* ---------------- main loop ---------------- */

  var lastNow = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    var t = now / 1000;
    hits = [];
    ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);

    if (screen === 'play' && run && !run.zen && !overlay && !run.finished && !shotFreeze) {
      run.timeLeft -= dt;
      var sec = Math.ceil(run.timeLeft);
      if (sec <= 10 && sec > 0 && sec !== lastTickSecond) {
        lastTickSecond = sec;
        window.Sound.tick();
      }
      if (run.timeLeft <= 0) {
        run.timeLeft = 0;
        timeOut();
      }
    }

    if (screen === 'title') drawTitle(t, now);
    else if (screen === 'select') drawSelect(t, now);
    else drawPlay(t, now);

    if (overlay === 'help') drawHelp();
    else if (overlay === 'pause') drawPause();
    else if (overlay === 'complete') drawComplete(now);
    else if (overlay === 'timeout') drawTimeout();

    stepFx(dt, now);
    requestAnimationFrame(frame);
  }

  /* ---------------- input ---------------- */

  function toStage(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * W,
      y: (event.clientY - rect.top) / rect.height * H,
    };
  }

  function hitAt(x, y) {
    for (var i = hits.length - 1; i >= 0; i--) {
      var h = hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function toggleMute() {
    save.muted = !save.muted;
    persist();
    window.Sound.setMuted(save.muted);
  }

  canvas.addEventListener('pointerdown', function (event) {
    event.preventDefault();
    canvas.focus();
    window.Sound.unlock();
    var p = toStage(event);
    var hit = hitAt(p.x, p.y);
    if (hit) {
      window.Sound.click();
      hit.action();
      return;
    }
    if (screen === 'play' && !overlay) {
      var now = performance.now();
      if (p.x >= PANEL_X[0] && p.x <= PANEL_X[0] + B.W) guess(0, p.x, p.y, now);
      else if (p.x >= PANEL_X[1] && p.x <= PANEL_X[1] + B.W) guess(1, p.x, p.y, now);
    }
  });

  canvas.addEventListener('pointermove', function (event) {
    var p = toStage(event);
    var hit = hitAt(p.x, p.y);
    var id = hit ? hit.id : null;
    if (id !== hoverId) {
      hoverId = id;
      if (id) window.Sound.hover();
    }
    canvas.style.cursor = hit ? 'pointer' : (screen === 'play' && !overlay ? 'crosshair' : 'default');
  });

  canvas.addEventListener('contextmenu', function (event) { event.preventDefault(); });

  document.addEventListener('keydown', function (event) {
    var key = event.key.toLowerCase();
    var now = performance.now();
    if (key === 'm') { toggleMute(); return; }
    if (overlay === 'help' && (key === 'escape' || key === 'enter' || key === ' ')) {
      overlay = null;
      if (helpReturn === 'title') screen = 'title';
      return;
    }
    if (screen === 'title' && (key === 'enter' || key === ' ')) { screen = 'select'; return; }
    if (screen === 'select' && key >= '1' && key <= '6') {
      var idx = Number(key) - 1;
      if (idx + 1 <= save.unlocked) startScene(idx);
      return;
    }
    if (screen !== 'play') return;
    if (key === 'h') useHint(now);
    else if (key === 'f') useFlicker(now);
    else if (key.indexOf('arrow') === 0 || key === 'tab') {
      event.preventDefault();
      if (overlay) return;
      reticle.visible = true;
      var step = event.shiftKey ? 4 : 16;
      if (key === 'arrowleft') reticle.x = Math.max(8, reticle.x - step);
      else if (key === 'arrowright') reticle.x = Math.min(B.W - 8, reticle.x + step);
      else if (key === 'arrowup') reticle.y = Math.max(8, reticle.y - step);
      else if (key === 'arrowdown') reticle.y = Math.min(B.H - 8, reticle.y + step);
      else if (key === 'tab') reticle.panel = reticle.panel === 0 ? 1 : 0;
    }
    else if ((key === 'enter' || key === ' ') && reticle.visible && !overlay) {
      event.preventDefault();
      guess(reticle.panel, PANEL_X[reticle.panel] + reticle.x, PANEL_Y + reticle.y, now);
    }
    else if (key === 'r') startScene(sceneIdx);
    else if (key === 'p' || key === 'escape') {
      if (overlay === 'pause') overlay = null;
      else if (!overlay && !run.finished) overlay = 'pause';
    } else if (key === 'enter' && overlay === 'complete' && sceneIdx < SCENES.length - 1) {
      startScene(sceneIdx + 1);
    }
  });

  /* ---------------- screenshot poses (?shot=…) ---------------- */

  function applyShot(name) {
    shotFreeze = true;
    var now = performance.now();
    if (name === 'cover') {
      // Aquarium mid-hunt: 4 found, hint halo on a fifth, 4 still hiding.
      startScene(3);
      var ids = ['turtle', 'jelly', 'clown', 'starfish'];
      ids.forEach(function (id) { run.found[id] = now - 1200; });
      run.foundCount = 4;
      run.score = 1450;
      run.streak = 3;
      run.bestStreak = 3;
      run.misses = 1;
      run.hintsLeft = 2;
      run.hintsUsed = 1;
      run.timeLeft = 132;
      run.hintId = 'ray';
      run.hintUntil = now + 60000;
      run.message = 'Found: the clownfish lost a stripe  (+400)';
      messageUntil = now + 60000;
    } else if (name === 'play') {
      startScene(4);
      ['moon', 'owl', 'shirt'].forEach(function (id) { run.found[id] = now - 1200; });
      run.foundCount = 3;
      run.score = 1000;
      run.streak = 2;
      run.timeLeft = 171;
      run.message = 'Found: the owl blinked shut  (+350)';
      messageUntil = now + 60000;
    } else if (name === 'select') {
      save.unlocked = SCENES.length;
      save.best = {
        market: { score: 2650, stars: 3 },
        clockmaker: { score: 2900, stars: 3 },
        platform: { score: 3100, stars: 2 },
        aquarium: { score: 3350, stars: 2 },
      };
      screen = 'select';
      overlay = null;
    } else if (name === 'complete') {
      startScene(0);
      run.scene.diffs.forEach(function (d) { run.found[d.id] = now - 1200; });
      run.foundCount = run.scene.diffs.length;
      run.score = 1750;
      run.misses = 1;
      run.bestStreak = 5;
      run.timeLeft = 74;
      finishScene(now);
      confetti = [];
    } else if (name === 'title') {
      screen = 'title';
    }
  }

  var params = new URLSearchParams(window.location.search);
  if (params.get('shot')) applyShot(params.get('shot'));
  window.Sound.setMuted(!!save.muted);

  // Small handle for automated play-testing and curious curators.
  window.NEARLY = {
    get screen() { return screen; },
    get overlay() { return overlay; },
    get sceneIdx() { return sceneIdx; },
    get run() { return run; },
    startScene: startScene,
    guessAt: function (panel, x, y) { guess(panel, PANEL_X[panel] + x, PANEL_Y + y, performance.now()); },
    hint: function () { useHint(performance.now()); },
    flicker: function () { useFlicker(performance.now()); },
    reticle: reticle,
    scenes: SCENES,
    panelX: PANEL_X,
    panelY: PANEL_Y,
  };

  requestAnimationFrame(frame);
})();
