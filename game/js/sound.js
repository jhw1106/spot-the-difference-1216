// NEARLY! — sound.js
// All audio is synthesised with WebAudio: no files, no network. A soft
// gallery hush (two detuned pads), find-chimes that climb a pentatonic
// ladder with your streak, and gentle wooden knocks for misses.
(function () {
  'use strict';

  var ctx = null;
  var master = null;
  var muted = false;
  var padNodes = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, at, dur, type, vol, glideTo) {
    if (!ctx) return;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, at);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, at + dur);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(vol, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  function noise(at, dur, vol, filterFreq) {
    if (!ctx) return;
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 900;
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(at);
  }

  // Pentatonic ladder for find chimes; streak climbs it.
  var LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0];

  var Sound = {
    unlock: function () { ensure(); },
    setMuted: function (m) {
      muted = !!m;
      if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.03);
    },
    isMuted: function () { return muted; },

    click: function () {
      if (!ensure()) return;
      tone(740, ctx.currentTime, 0.09, 'triangle', 0.10, 560);
    },
    hover: function () {
      if (!ctx) return;
      tone(980, ctx.currentTime, 0.05, 'sine', 0.03);
    },
    found: function (streak) {
      if (!ensure()) return;
      var now = ctx.currentTime;
      var idx = Math.min(LADDER.length - 1, Math.max(0, streak - 1));
      tone(LADDER[idx], now, 0.5, 'sine', 0.20);
      tone(LADDER[idx] * 2, now, 0.32, 'sine', 0.07);
      tone(LADDER[idx] * 1.5, now + 0.07, 0.42, 'triangle', 0.10);
      noise(now, 0.08, 0.05, 4200);
    },
    miss: function () {
      if (!ensure()) return;
      var now = ctx.currentTime;
      tone(196, now, 0.22, 'triangle', 0.16, 147);
      noise(now, 0.12, 0.10, 700);
    },
    hint: function () {
      if (!ensure()) return;
      var now = ctx.currentTime;
      tone(1318.51, now, 0.6, 'sine', 0.10);
      tone(1975.53, now + 0.12, 0.7, 'sine', 0.07);
      tone(2637.02, now + 0.24, 0.8, 'sine', 0.045);
    },
    flicker: function () {
      if (!ensure()) return;
      var now = ctx.currentTime;
      for (var i = 0; i < 4; i++) {
        tone(440 + i * 110, now + i * 0.16, 0.1, 'square', 0.035);
      }
    },
    tick: function () {
      if (!ctx) return;
      tone(1174.66, ctx.currentTime, 0.06, 'sine', 0.06);
    },
    complete: function (stars) {
      if (!ensure()) return;
      var now = ctx.currentTime;
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], now + i * 0.13, 0.7, 'triangle', 0.16);
        tone(notes[i] * 2, now + i * 0.13, 0.4, 'sine', 0.05);
      }
      if (stars >= 3) tone(1567.98, now + 0.56, 1.0, 'sine', 0.13);
      noise(now + 0.1, 0.5, 0.04, 6000);
    },
    fail: function () {
      if (!ensure()) return;
      var now = ctx.currentTime;
      tone(392, now, 0.4, 'triangle', 0.14);
      tone(329.63, now + 0.22, 0.5, 'triangle', 0.14);
      tone(261.63, now + 0.46, 0.8, 'triangle', 0.14);
    },

    // The gallery hush: slow-breathing pad chords, started on first play.
    startPad: function () {
      if (!ensure() || padNodes) return;
      var gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(0.035, ctx.currentTime, 2.5);
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 720;
      filter.connect(gain);
      gain.connect(master);
      var freqs = [130.81, 196.0, 261.63, 329.63];
      var oscs = freqs.map(function (f, i) {
        var osc = ctx.createOscillator();
        osc.type = i < 2 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = i % 2 === 0 ? -4 : 4;
        var og = ctx.createGain();
        og.gain.value = i < 2 ? 0.5 : 0.22;
        osc.connect(og);
        og.connect(filter);
        osc.start();
        return osc;
      });
      var lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      var lfoGain = ctx.createGain();
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      padNodes = { gain: gain, oscs: oscs, lfo: lfo };
    },
    stopPad: function () {
      if (!padNodes || !ctx) return;
      var nodes = padNodes;
      padNodes = null;
      nodes.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      setTimeout(function () {
        nodes.oscs.forEach(function (o) { try { o.stop(); } catch (e) { /* already stopped */ } });
        try { nodes.lfo.stop(); } catch (e) { /* already stopped */ }
      }, 1600);
    },
  };

  window.Sound = Sound;
})();
