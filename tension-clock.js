/* LLS tension clock — 14 Dec 2026 (owner: "the last 30 seconds of the clock, whatever the time is, to build tension").
   Our own game-show style sound, made in the browser (no audio files, no copyrighted music):
   - last 30 s: a clock tick-tock every second over a low heartbeat that rises in pitch and volume
   - last 10 s: the ticks double up (every half second)
   - 0:00: a deep "bong"
   Used by lessons/lesson.js (lesson-page clock) and portal.js (games ▶ Play timer).
   API: LLSTension.unlock() on a click · .tick(secondsLeft) once per second · .end() at 0:00 · .muted() / .toggleMute() */
(function () {
  var ctx = null, KEY = "llsTensionMute", WINDOW = 30;
  function muted() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function toggleMute() { var m = !muted(); try { localStorage.setItem(KEY, m ? "1" : "0"); } catch (e) {} return m; }
  function ac() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
    } catch (e) { ctx = null; }
    return ctx;
  }
  function click(t, freq, vol) {
    var a = ctx, len = Math.floor(a.sampleRate * 0.03), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 6; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
  }
  function thump(t, freq, vol) {
    var a = ctx, o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(freq * 1.6, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.08);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.35);
  }
  function tick(left) {
    if (muted() || !(left > 0) || left > WINDOW || !ac()) return;
    var p = 1 - (left - 1) / WINDOW, t = ctx.currentTime + 0.01;   // p: 0 → 1 across the last 30 s
    click(t, left % 2 ? 2600 : 1700, 0.5 + 0.5 * p);                // tick … tock
    thump(t, 55 + 55 * p, 0.25 + 0.45 * p);                         // heartbeat, rising
    if (left <= 10) { click(t + 0.5, left % 2 ? 1700 : 2600, 0.8); thump(t + 0.5, 55 + 55 * p, 0.3 + 0.4 * p); }
  }
  function end() {
    if (muted() || !ac()) return;
    var a = ctx, t = a.currentTime + 0.02;
    [[98, 0.5], [147, 0.3], [196, 0.22], [294, 0.1]].forEach(function (h) {
      var o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.value = h[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(h[1], t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 2.7);
    });
  }
  // shared look: the clock pulses red in the last 30 s
  try {
    var st = document.createElement("style");
    st.textContent = ".lls-tense{color:#fff!important;background:#c62828!important;animation:llsTense 1s infinite}" +
      "@keyframes llsTense{0%{transform:scale(1)}12%{transform:scale(1.08)}30%{transform:scale(1)}}";
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
  window.LLSTension = { WINDOW: WINDOW, unlock: ac, tick: tick, end: end, muted: muted, toggleMute: toggleMute };
})();
