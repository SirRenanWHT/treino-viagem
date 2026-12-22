import { Component, HostListener, inject } from '@angular/core';
import { ConfirmModalService } from '../../services/confirm-modal.service';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  template: `
    @if (modal.config(); as cfg) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-message"
        (click)="onBackdropClick($event)"
      >
        <div class="bg-surface-900 border border-surface-700 rounded-2xl max-w-sm w-full p-5 shadow-2xl">
          <h2 id="confirm-modal-title" class="text-base font-extrabold text-white">{{ cfg.title }}</h2>
          <p id="confirm-modal-message" class="text-sm text-zinc-300 mt-1.5">{{ cfg.message }}</p>
          <div class="flex items-center justify-end gap-2.5 mt-5">
            <button
              type="button"
              (click)="modal.close()"
              class="px-4 py-2 text-xs font-semibold rounded-xl bg-surface-800 hover:bg-surface-700 text-zinc-200 transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              (click)="modal.confirm()"
              class="px-4 py-2 text-xs font-bold rounded-xl bg-brand-600 hover:bg-brand-500 text-white transition"
            >
              {{ cfg.confirmLabel || 'Confirmar' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmModalComponent {
  readonly modal = inject(ConfirmModalService);

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.modal.config()) {
      this.modal.close();
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.modal.close();
    }
  }
}
