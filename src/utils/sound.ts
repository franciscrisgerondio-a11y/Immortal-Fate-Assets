class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainLevel = 0.06,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(gainLevel, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  public click() {
    this.playTone(540, 720, 0.05, 'triangle', 0.05);
  }

  public paint() {
    this.playTone(320, 440, 0.04, 'square', 0.03);
  }

  public slash() {
    this.playTone(680, 140, 0.14, 'sawtooth', 0.07);
    this.playTone(980, 320, 0.12, 'square', 0.04, 0.03);
  }

  public azureSkill() {
    this.playTone(440, 880, 0.12, 'triangle', 0.07, 0);
    this.playTone(660, 1320, 0.16, 'square', 0.05, 0.08);
    this.playTone(880, 440, 0.2, 'sawtooth', 0.05, 0.16);
  }

  public hit() {
    this.playTone(180, 65, 0.14, 'sawtooth', 0.08);
  }

  public heal() {
    this.playTone(523.25, 523.25, 0.09, 'triangle', 0.06, 0);
    this.playTone(659.25, 659.25, 0.09, 'triangle', 0.06, 0.07);
    this.playTone(783.99, 1046.5, 0.16, 'triangle', 0.06, 0.14);
  }

  public victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, idx === 3 ? 0.28 : 0.11, 'square', 0.05, idx * 0.11);
    });
  }
}

export const retroAudio = new RetroSoundEngine();
