// Sound effects, all generated in code (no sound files to download).
// iPads only allow sound after a tap, so Sound.start() is called from the Play button.

const Sound = (() => {
  let ctx = null;
  let master = null;
  let muted = false;
  let spinTimer = null;

  function start() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.5;
        master.connect(ctx.destination);
      }
      if (ctx.state !== 'running') ctx.resume();
    } catch (e) { /* no sound available; the game still works */ }
  }

  // If the iPad pauses audio (e.g. after switching apps), the next tap wakes it.
  function wake() { if (ctx && ctx.state !== 'running') ctx.resume(); }

  function setMuted(m) {
    muted = m;
    if (master) master.gain.value = muted ? 0 : 0.5;
    if (muted) hush();
  }

  function tone(freq, when, dur, type, vol, slideTo) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  function tap() { tone(660, 0, 0.06, 'triangle', 0.2); }

  function spinStart() {
    spinStop();
    if (!ctx) return;
    let n = 0;
    spinTimer = setInterval(() => {
      tone(n % 2 ? 190 : 230, 0, 0.04, 'square', 0.07);
      n++;
    }, 75);
  }
  function spinStop() {
    if (spinTimer) { clearInterval(spinTimer); spinTimer = null; }
  }

  function reelStop() {
    tone(150, 0, 0.14, 'sine', 0.5, 60);
    tone(420, 0, 0.04, 'square', 0.1);
  }

  function smallWin() {
    [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.2, 'triangle', 0.3));
    tone(1047, 0.27, 0.35, 'triangle', 0.3);
  }

  function bigWin() {
    const tune = [523, 523, 659, 784, 659, 784, 1047];
    tune.forEach((f, i) => tone(f, i * 0.13, 0.22, 'square', 0.16));
    tone(1047, 0.95, 0.9, 'triangle', 0.35);
    tone(1319, 0.95, 0.9, 'triangle', 0.25);
    tone(1568, 0.95, 0.9, 'triangle', 0.2);
    for (let i = 0; i < 18; i++) tone(1800 + Math.random() * 1400, 0.2 + i * 0.11, 0.08, 'sine', 0.12);
  }

  function clue() {
    [392, 466, 587, 784].forEach((f, i) => tone(f, i * 0.16, 0.7, 'sine', 0.3));
    tone(1175, 0.7, 1.0, 'sine', 0.18);
  }

  function coins() {
    for (let i = 0; i < 6; i++) tone(1500 + i * 180, i * 0.07, 0.1, 'sine', 0.2);
  }

  function ball() { tone(880, 0, 0.09, 'sine', 0.25); tone(1175, 0.1, 0.16, 'sine', 0.25); }
  function daub() { tone(240, 0, 0.12, 'sine', 0.5, 120); tone(900, 0, 0.03, 'square', 0.06); }
  function nope() { tone(200, 0, 0.12, 'triangle', 0.25); tone(160, 0.12, 0.16, 'triangle', 0.25); }
  function shout() { [784, 988, 784, 988].forEach((f, i) => tone(f, i * 0.12, 0.14, 'square', 0.12)); }

  // Reads a bingo call aloud, if the tablet has a British voice built in. Only
  // voices on the device itself are used, so nothing is ever sent anywhere.
  function speak(text) {
    try {
      if (muted || !Game.state.voice || !window.speechSynthesis) return;
      const voice = speechSynthesis.getVoices().find(v => /^en[-_]GB/i.test(v.lang) && v.localService);
      if (!voice) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) { /* no voice available; the call is on screen anyway */ }
  }
  function hush() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* fine */ } }

  return { ball, daub, nope, shout, speak, hush, start, wake, setMuted, tap, spinStart, spinStop, reelStop, smallWin, bigWin, clue, coins };
})();
