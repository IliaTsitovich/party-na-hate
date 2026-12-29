let audio: AudioContext | undefined;

/** Каждая нота: [частота, задержка, длительность] */
function play(notes: [number, number, number][]) {
  try {
    audio ??= new AudioContext();
    for (const [frequency, delay, length] of notes) {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const start = audio.currentTime + delay;
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + length);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + length);
    }
  } catch {
    // звук не обязателен
  }
}

export const playCorrect = () => play([[523, 0, 0.2], [659, 0.12, 0.2], [784, 0.24, 0.5]]);
export const playWrong = () => play([[220, 0, 0.3], [165, 0.22, 0.6]]);
export const playTick = () => play([[660, 0, 0.08]]);
