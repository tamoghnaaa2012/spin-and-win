// ============================================================================
// Lightweight sound effects generated with the Web Audio API.
// No external audio files to host -- keeps the project fully self-contained
// and GitHub-Pages friendly. All sounds are gated by settings.soundEnabled.
// ============================================================================

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', volume = 0.15) {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch (err) {
    console.warn('Sound playback failed:', err);
  }
}

/** Soft repeating tick, played while the wheel spins. */
export function playTick() {
  playTone(720, 0.06, 'square', 0.05);
}

/** Cheerful ascending chime for a win. */
export function playWinChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.35, 'sine', 0.12), i * 90);
  });
}

/** Gentle low tone for a "try again" / no-win outcome. */
export function playLoseTone() {
  playTone(220, 0.4, 'sine', 0.1);
}
