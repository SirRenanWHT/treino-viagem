import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { ToastService } from './toast.service';
import { formatSeconds } from '../utils/date.util';

@Injectable({ providedIn: 'root' })
export class TimerService {
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  private intervalId: ReturnType<typeof setInterval> | null = null;
  private finishedTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private targetEndTime: number | null = null;
  private audioCtx: AudioContext | null = null;

  readonly remainingSeconds = signal(0);
  readonly isRunning = signal(false);
  readonly isFinished = signal(false);
  readonly display = computed(() => formatSeconds(this.remainingSeconds()));

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.clearTimers();
    });
  }

  startPreset(seconds: number): void {
    this.pause();
    this.isFinished.set(false);
    this.remainingSeconds.set(Math.max(0, Math.floor(seconds)));
    this.start();
  }

  toggleStartPause(): void {
    if (this.isRunning()) {
      this.pause();
    } else {
      this.start();
    }
  }

  start(): void {
    if (this.remainingSeconds() <= 0 || this.isRunning()) return;
    this.isFinished.set(false);
    this.targetEndTime = Date.now() + this.remainingSeconds() * 1000;
    this.isRunning.set(true);

    // Tick at 250ms and derive remaining time from Date.now() to prevent drift when backgrounded
    this.intervalId = setInterval(() => this.tick(), 250);
  }

  pause(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.targetEndTime !== null) {
      const left = Math.max(0, Math.ceil((this.targetEndTime - Date.now()) / 1000));
      this.remainingSeconds.set(left);
      this.targetEndTime = null;
    }
    this.isRunning.set(false);
  }

  reset(): void {
    this.pause();
    this.remainingSeconds.set(0);
    this.isFinished.set(false);
    if (this.finishedTimeoutId) {
      clearTimeout(this.finishedTimeoutId);
      this.finishedTimeoutId = null;
    }
  }

  private tick(): void {
    if (this.targetEndTime === null) return;
    const left = Math.ceil((this.targetEndTime - Date.now()) / 1000);
    if (left <= 0) {
      this.remainingSeconds.set(0);
      this.targetEndTime = null;
      this.pause();
      this.isFinished.set(true);
      this.playBeep();
      this.toast.show('Tempo finalizado! Bora para a próxima série!');
      if (this.finishedTimeoutId) {
        clearTimeout(this.finishedTimeoutId);
      }
      this.finishedTimeoutId = setTimeout(() => {
        this.isFinished.set(false);
      }, 3000);
      return;
    }
    if (left !== this.remainingSeconds()) {
      this.remainingSeconds.set(left);
    }
  }

  private playBeep(): void {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      const now = this.audioCtx.currentTime;
      [0, 0.22].forEach((offset) => {
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now + offset);
        gain.gain.setValueAtTime(0.09, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.17);
      });
    } catch {
      // Ignore audio errors when autoplay is blocked by the browser
    }
  }

  private clearTimers(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.finishedTimeoutId) {
      clearTimeout(this.finishedTimeoutId);
      this.finishedTimeoutId = null;
    }
  }
}
