import { Injectable, signal } from '@angular/core';
import { ConfirmModalConfig } from '../models/workout.model';

@Injectable({ providedIn: 'root' })
export class ConfirmModalService {
  readonly config = signal<ConfirmModalConfig | null>(null);

  open(config: ConfirmModalConfig): void {
    this.config.set({
      ...config,
      confirmLabel: config.confirmLabel ?? 'Confirmar',
    });
  }

  close(): void {
    this.config.set(null);
  }

  confirm(): void {
    const current = this.config();
    this.close();
    current?.onConfirm();
  }
}
