// Synthesized Quizizz-inspired Web Audio sound effects (100% offline, zero external files)

window.QUIZ_AUDIO = (function () {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, startOffset, duration, type = 'sine', gainVal = 0.14) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setEnabled(flag) {
      enabled = Boolean(flag);
    },
    isEnabled() {
      return enabled;
    },
    click() {
      tone(520, 0, 0.06, 'triangle', 0.09);
    },
    correct(streak = 1) {
      const boost = Math.min(streak - 1, 6) * 35;
      tone(523.25 + boost, 0, 0.14, 'triangle', 0.15);
      tone(659.25 + boost, 0.08, 0.16, 'triangle', 0.15);
      tone(783.99 + boost, 0.16, 0.24, 'sine', 0.16);
      if (streak >= 3) {
        tone(1046.5 + boost, 0.22, 0.28, 'sine', 0.14);
      }
    },
    wrong() {
      tone(240, 0, 0.16, 'sawtooth', 0.09);
      tone(185, 0.11, 0.24, 'sawtooth', 0.09);
    },
    powerup() {
      tone(440, 0, 0.09, 'sine', 0.12);
      tone(660, 0.07, 0.09, 'sine', 0.12);
      tone(880, 0.14, 0.18, 'triangle', 0.14);
    },
    finish(highScore = true) {
      const notes = highScore
        ? [523.25, 659.25, 783.99, 1046.5]
        : [392.0, 440.0, 523.25];
      notes.forEach((n, idx) => {
        tone(n, idx * 0.11, 0.34, 'triangle', 0.15);
      });
    }
  };
})();
