// Sounds with no files: a few WebAudio tones, made on the spot. The context
// is created on the first user gesture (browsers forbid audio before one),
// and every call is guarded, so a silent browser simply stays silent.
let context = null;

function audio() {
  if (context) return context;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
    return context;
  } catch {
    return null;
  }
}

function tone(freq, seconds, type, gainValue, when = 0) {
  const ctx = audio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ctx.currentTime + when;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.05);
  } catch {
    /* a browser that will not play is a browser that stays silent */
  }
}

/** Unlock audio on the first pointer press, as the autoplay rules ask. */
export function unlockSound() {
  audio();
}

/** A soft click for using a hotspot. */
export function playClick() {
  tone(620, 0.07, 'triangle', 0.08);
}

/** A bright chime for picking something up. */
export function playPickup() {
  tone(880, 0.12, 'sine', 0.1);
  tone(1318, 0.16, 'sine', 0.08, 0.08);
}

/** A low thud for a wrong try at the pot. */
export function playWrong() {
  tone(180, 0.18, 'sawtooth', 0.05);
}

/** The pot coming to the boil: a rising little arpeggio. */
export function playCook() {
  [523, 659, 784].forEach((f, i) => tone(f, 0.2, 'triangle', 0.09, i * 0.12));
}

/** The bowl is served: a warm four-note fanfare. */
export function playServed() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, i * 0.14));
}
