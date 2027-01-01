import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

/**
 * Authentic Mechanical Watch-Tick & Lesson Feedback Sound Engine
 * Uses decoded AudioBuffers from real recorded audio:
 *  - /sounds/dial-tick.mp3      (mechanical watch escapement tick, ~38ms)
 *  - /sounds/unit-snap.mp3      (mechanical clock latch detent, ~75ms)
 *  - /sounds/correct-chime.mp3  (real recorded chime cue)
 *  - /sounds/wrong-buzz.mp3     (soft recorded low cue)
 * Zero oscillator synthesis — pure zero-latency polyphonic Web Audio playback.
 */

class MechanicalSoundEngine {
  private ctx: AudioContext | null = null;
  private tickBuffer: AudioBuffer | null = null;
  private snapBuffer: AudioBuffer | null = null;
  private correctBuffer: AudioBuffer | null = null;
  private wrongBuffer: AudioBuffer | null = null;
  private completeBuffer: AudioBuffer | null = null;
  private loadingPromise: Promise<void> | null = null;
  private enabled = true;
  private hapticsEnabled = true;
  private unlocked = false;
  private lastTickTime = 0;
  private lastSnapTime = 0;
  private readonly MIN_TICK_COOLDOWN_MS = 32;
  private readonly MIN_SNAP_COOLDOWN_MS = 85;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx({ latencyHint: 'interactive' });
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setHapticsEnabled(enabled: boolean): void {
    this.hapticsEnabled = enabled;
  }

  /**
   * Must be bound to early touchstart / pointerdown for iOS Safari & Android Chrome unlock.
   */
  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!this.unlocked) {
      try {
        const silent = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silent;
        src.connect(ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch {
        // Ignore if context is not yet permitted
      }
    }

    if (
      !this.tickBuffer ||
      !this.snapBuffer ||
      !this.correctBuffer ||
      !this.wrongBuffer ||
      !this.completeBuffer
    ) {
      void this.preload();
    }
  }

  public async preload(): Promise<void> {
    if (
      this.tickBuffer &&
      this.snapBuffer &&
      this.correctBuffer &&
      this.wrongBuffer &&
      this.completeBuffer
    ) {
      return;
    }
    if (this.loadingPromise) return this.loadingPromise;

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.loadingPromise = (async () => {
      const loadFile = async (url: string): Promise<AudioBuffer | null> => {
        try {
          const res = await fetch(url);
          if (!res.ok) return null;
          const arrayBuf = await res.arrayBuffer();
          return await ctx.decodeAudioData(arrayBuf.slice(0));
        } catch {
          return null;
        }
      };

      const [tick, snap, correct, wrong, complete] = await Promise.all([
        this.tickBuffer ? Promise.resolve(this.tickBuffer) : loadFile('/sounds/dial-tick.mp3'),
        this.snapBuffer ? Promise.resolve(this.snapBuffer) : loadFile('/sounds/unit-snap.mp3'),
        this.correctBuffer
          ? Promise.resolve(this.correctBuffer)
          : loadFile('/sounds/correct-chime.mp3'),
        this.wrongBuffer ? Promise.resolve(this.wrongBuffer) : loadFile('/sounds/wrong-buzz.mp3'),
        this.completeBuffer
          ? Promise.resolve(this.completeBuffer)
          : loadFile('/sounds/lesson-complete.mp3'),
      ]);

      if (tick) this.tickBuffer = tick;
      if (snap) this.snapBuffer = snap;
      if (correct) this.correctBuffer = correct;
      if (wrong) this.wrongBuffer = wrong;
      if (complete) this.completeBuffer = complete;
    })();

    try {
      await this.loadingPromise;
    } finally {
      this.loadingPromise = null;
    }
  }

  private vibrate(
    pattern: number | number[],
    nativeStyle: ImpactStyle = ImpactStyle.Light
  ): void {
    if (!this.hapticsEnabled) return;
    if (Capacitor.isNativePlatform()) {
      void Haptics.impact({ style: nativeStyle }).catch(() => {});
      return;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore restricted vibrate contexts
      }
    }
  }

  /**
   * Polyphonic crisp mechanical watch tick ("tek-tek-tek").
   */
  public playTick(speedNorm = 0.35): void {
    const now = performance.now();
    if (now - this.lastTickTime < this.MIN_TICK_COOLDOWN_MS) return;
    this.lastTickTime = now;

    this.vibrate(5);
    if (!this.enabled) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    if (!this.tickBuffer) {
      void this.preload();
      return;
    }

    try {
      const source = ctx.createBufferSource();
      source.buffer = this.tickBuffer;

      const clampedSpeed = Math.max(0, Math.min(1, speedNorm));
      const baseRate = 0.97 + clampedSpeed * 0.05;
      const jitter = (Math.random() - 0.5) * 0.04;
      source.playbackRate.value = Math.max(0.96, Math.min(1.06, baseRate + jitter));

      const gain = ctx.createGain();
      gain.gain.value = 0.52 + clampedSpeed * 0.16;

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
    } catch {
      // Never throw inside scroll/pointer rAF loop
    }
  }

  /**
   * Deeper mechanical latch detent when crossing a unit boundary or tapping unit arrows.
   */
  public playUnitSnap(): void {
    const now = performance.now();
    if (now - this.lastSnapTime < this.MIN_SNAP_COOLDOWN_MS) return;
    this.lastSnapTime = now;

    this.vibrate(9, ImpactStyle.Medium);
    if (!this.enabled) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const buffer = this.snapBuffer ?? this.tickBuffer;
    if (!buffer) {
      void this.preload();
      return;
    }

    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = 0.98 + Math.random() * 0.04;

      const gain = ctx.createGain();
      gain.gain.value = 0.65;

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore
    }
  }

  /**
   * Warm uplifting chime + celebratory double haptic for correct answers.
   */
  public playCorrect(): void {
    this.vibrate([10, 35, 16], ImpactStyle.Medium);
    if (!this.enabled) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const buffer = this.correctBuffer ?? this.snapBuffer;
    if (!buffer) {
      void this.preload();
      return;
    }

    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = 1.0;

      const gain = ctx.createGain();
      gain.gain.value = 0.68;

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore
    }
  }

  /**
   * Soft low mechanical nudge + subtle haptic for incorrect answers.
   */
  public playWrong(): void {
    this.vibrate(20, ImpactStyle.Heavy);
    if (!this.enabled) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const buffer = this.wrongBuffer ?? this.snapBuffer;
    if (!buffer) {
      void this.preload();
      return;
    }

    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = 0.92;

      const gain = ctx.createGain();
      gain.gain.value = 0.82;

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore
    }
  }

  /**
   * Warm, calm confirmation chime when finishing a full lesson or activating Pro.
   */
  public playLessonComplete(): void {
    this.vibrate([12, 40, 12, 40, 22], ImpactStyle.Heavy);
    if (!this.enabled) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const buffer = this.completeBuffer ?? this.correctBuffer ?? this.snapBuffer;
    if (!buffer) {
      void this.preload();
      return;
    }

    try {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = 1.0;

      const gain = ctx.createGain();
      gain.gain.value = 0.7;

      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore
    }
  }
}

export const soundEngine = new MechanicalSoundEngine();
