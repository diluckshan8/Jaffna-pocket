class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.08,
    delay = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playStep(inGrass: boolean): void {
    const pitchJitter = 0.92 + Math.random() * 0.16;
    if (inGrass) {
      this.playTone(320 * pitchJitter, 0.045, 'sawtooth', 0.022, 0, 190);
    } else {
      this.playTone(150 * pitchJitter, 0.035, 'triangle', 0.026, 0, 90);
    }
  }

  public playSelect(): void {
    this.playTone(580, 0.06, 'triangle', 0.06, 0, 740);
  }

  public playTempleHeal(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, 'sine', 0.08, idx * 0.11);
      this.playTone(n * 2, 0.24, 'triangle', 0.028, idx * 0.11);
    });
  }

  public playEncounterStart(): void {
    const notes = [330, 392, 494, 587, 784];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.11, 'square', 0.045, idx * 0.06);
    });
  }

  public playHit(superEffective: boolean): void {
    if (superEffective) {
      this.playTone(260, 0.16, 'sawtooth', 0.11, 0, 72);
      this.playTone(540, 0.14, 'square', 0.06, 0.04, 180);
    } else {
      const jitter = 0.92 + Math.random() * 0.16;
      this.playTone(210 * jitter, 0.11, 'triangle', 0.09, 0, 95);
    }
  }

  public playOrbThrow(): void {
    this.playTone(340, 0.18, 'sine', 0.065, 0, 680);
  }

  public playOrbWobble(): void {
    this.playTone(260, 0.09, 'triangle', 0.06, 0, 340);
  }

  public playCaptureSuccess(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.22, 'triangle', 0.085, idx * 0.09);
    });
  }

  public playLevelUp(): void {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.2, 'triangle', 0.08, idx * 0.08);
    });
  }

  public playDefeat(): void {
    const notes = [349.23, 311.13, 277.18, 220];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'sawtooth', 0.055, idx * 0.14);
    });
  }

  public playCoin(): void {
    this.playTone(880, 0.08, 'sine', 0.06, 0);
    this.playTone(1174.66, 0.14, 'sine', 0.06, 0.07);
  }
}

export const soundEngine = new SoundEngine();
