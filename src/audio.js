// ============================================================================
// Desktop Aquarium Idle-Fisher — Cozy Web Audio Soundscape
// Pure Web Audio API, zero audio assets needed, muted cleanly when toggled
// ============================================================================

window.COZY_AUDIO = (() => {
  let ctx = null;
  let enabled = false;

  function init() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  function setEnabled(val) {
    enabled = !!val;
    if (enabled) init();
  }

  function isEnabled() {
    return enabled;
  }

  function playTone(freq, duration = 0.14, type = 'sine', vol = 0.08, delay = 0) {
    if (!enabled) return;
    init();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPlop() {
    if (!enabled) return;
    init();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  function playCatch(rarity = 'common', shiny = false) {
    if (!enabled) return;
    if (rarity === 'trash') {
      playTone(150, 0.12, 'triangle', 0.05, 0.0);
      playTone(115, 0.14, 'sine', 0.04, 0.06);
    } else if (shiny || rarity === 'divine') {
      // Celestial ascending harp chord
      playTone(523.25, 0.22, 'triangle', 0.07, 0.00);
      playTone(659.25, 0.22, 'triangle', 0.07, 0.06);
      playTone(783.99, 0.24, 'triangle', 0.07, 0.12);
      playTone(1046.5, 0.28, 'sine',     0.08, 0.18);
      playTone(1318.5, 0.42, 'sine',     0.08, 0.25);
    } else if (rarity === 'legendary') {
      playTone(440.0,  0.2,  'triangle', 0.07, 0.00);
      playTone(554.37, 0.2,  'triangle', 0.07, 0.07);
      playTone(659.25, 0.24, 'triangle', 0.07, 0.14);
      playTone(880.0,  0.34, 'sine',     0.08, 0.21);
    } else if (rarity === 'epic' || rarity === 'rare') {
      playTone(440.0,  0.18, 'triangle', 0.06, 0.00);
      playTone(554.37, 0.2,  'triangle', 0.06, 0.08);
      playTone(659.25, 0.26, 'sine',     0.07, 0.16);
    } else {
      playPlop();
    }
  }

  function playCoin() {
    if (!enabled) return;
    playTone(880, 0.09, 'sine', 0.05, 0.0);
    playTone(1174.66, 0.14, 'sine', 0.05, 0.05);
  }

  function playUpgrade() {
    if (!enabled) return;
    playTone(392.0, 0.12, 'triangle', 0.06, 0.00);
    playTone(523.25, 0.14, 'triangle', 0.06, 0.07);
    playTone(659.25, 0.22, 'triangle', 0.07, 0.14);
  }

  function playHit(superEffective = false) {
    if (!enabled) return;
    if (superEffective) {
      playTone(220, 0.09, 'sawtooth', 0.06, 0.0);
      playTone(440, 0.12, 'square',   0.05, 0.05);
      playTone(660, 0.16, 'triangle', 0.06, 0.10);
    } else {
      playTone(170, 0.10, 'sawtooth', 0.05, 0.0);
      playTone(120, 0.12, 'triangle', 0.05, 0.04);
    }
  }

  function playHeal() {
    if (!enabled) return;
    playTone(523.25, 0.14, 'sine', 0.06, 0.00);
    playTone(659.25, 0.14, 'sine', 0.06, 0.07);
    playTone(783.99, 0.22, 'sine', 0.06, 0.14);
  }

  function playVictory() {
    if (!enabled) return;
    playTone(523.25, 0.14, 'triangle', 0.07, 0.00);
    playTone(659.25, 0.14, 'triangle', 0.07, 0.10);
    playTone(783.99, 0.14, 'triangle', 0.07, 0.20);
    playTone(1046.5, 0.36, 'triangle', 0.08, 0.30);
  }

  function playShutter() {
    if (!enabled) return;
    playTone(1200, 0.04, 'square',   0.05, 0.00);
    playTone(700,  0.05, 'triangle', 0.05, 0.045);
    playTone(980,  0.10, 'sine',     0.05, 0.11);
  }

  return {
    setEnabled,
    isEnabled,
    playPlop,
    playCatch,
    playCoin,
    playUpgrade,
    playHit,
    playHeal,
    playVictory,
    playShutter
  };
})();
