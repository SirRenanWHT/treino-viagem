import { DestroyRef, Injectable, inject, signal } from '@angular/core';

export interface ToastState {
  visible: boolean;
  message: string;
  isWarning: boolean;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly destroyRef = inject(DestroyRef);
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly state = signal<ToastState>({
    visible: false,
    message: 'Salvo com sucesso!',
    isWarning: false,
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
      }
    });
  }

  show(message: string, isWarning = false): void {
    this.state.set({ visible: true, message, isWarning });
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    this.timeoutId = setTimeout(() => {
      this.state.update((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }
}
