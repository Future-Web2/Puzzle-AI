let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let musicOsc: OscillatorNode[] = [];
let isMuted = false;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    musicGain = audioCtx.createGain();
    sfxGain = audioCtx.createGain();
    masterGain.gain.value = 0.8;
    musicGain.gain.value = 0.3;
    sfxGain.gain.value = 0.9;
    musicGain.connect(masterGain);
    sfxGain.connect(masterGain);
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gainValue = 0.4,
  startDelay = 0
): void {
  if (isMuted) return;
  try {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(sfxGain!);
    osc.frequency.value = freq;
    osc.type = type;
    const t = ctx.currentTime + startDelay;
    gain.gain.setValueAtTime(gainValue, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  } catch {
    // Audio not available
  }
}

export const SoundEngine = {
  init(): void {
    getCtx();
  },

  unlock(): void {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
  },

  setMasterVolume(v: number): void {
    if (masterGain) masterGain.gain.value = v;
  },

  setMusicVolume(v: number): void {
    if (musicGain) musicGain.gain.value = v;
  },

  setSFXVolume(v: number): void {
    if (sfxGain) sfxGain.gain.value = v;
  },

  setMuted(m: boolean): void {
    isMuted = m;
    if (masterGain) masterGain.gain.value = m ? 0 : 0.8;
  },

  hover(): void {
    playTone(880, 0.05, "sine", 0.1);
  },

  pick(): void {
    playTone(523, 0.08, "sine", 0.3);
    playTone(659, 0.08, "sine", 0.2, 0.05);
  },

  drop(): void {
    playTone(330, 0.12, "triangle", 0.25);
  },

  snap(): void {
    // Major chord arpeggio
    [523, 659, 784].forEach((f, i) => playTone(f, 0.15, "sine", 0.3, i * 0.04));
  },

  wrong(): void {
    playTone(220, 0.15, "sawtooth", 0.2);
    playTone(196, 0.2, "sawtooth", 0.15, 0.1);
  },

  click(): void {
    playTone(1047, 0.06, "sine", 0.2);
  },

  victory(): void {
    // Victory fanfare
    const notes = [523, 659, 784, 1047, 1047, 784, 1047];
    const times = [0, 0.1, 0.2, 0.35, 0.5, 0.6, 0.75];
    notes.forEach((f, i) => playTone(f, 0.25, "sine", 0.5, times[i]));
  },

  startAmbient(): void {
    if (isMuted) return;
    try {
      const ctx = getCtx();
      if (ctx.state === "suspended") ctx.resume();

      // Subtle ambient drone
      const freqs = [55, 82.5, 110];
      musicOsc = freqs.map((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        gain.gain.value = 0.03;
        osc.connect(gain);
        gain.connect(musicGain!);
        osc.start();
        return osc;
      });
    } catch {
      // Audio not available
    }
  },

  stopAmbient(): void {
    musicOsc.forEach((osc) => {
      try { osc.stop(); } catch { /* already stopped */ }
    });
    musicOsc = [];
  },

  destroy(): void {
    this.stopAmbient();
    if (audioCtx) {
      audioCtx.close();
      audioCtx = null;
      masterGain = null;
      musicGain = null;
      sfxGain = null;
    }
  },
};
