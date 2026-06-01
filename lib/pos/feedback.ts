let audioContext: AudioContext | null = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

/** Beep corto al agregar producto (opcional, no bloquea si falla). */
export function playPosAddBeep() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    void ctx.resume();

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.value = 0.04;

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    oscillator.start(now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    oscillator.stop(now + 0.08);
  } catch {
    // Sin sonido si el navegador lo bloquea
  }
}
