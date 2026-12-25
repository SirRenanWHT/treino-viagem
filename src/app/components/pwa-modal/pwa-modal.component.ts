import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { PwaService } from '../../services/pwa.service';
import { ToastService } from '../../services/toast.service';
import { WorkoutStateService } from '../../services/workout-state.service';

@Component({
  selector: 'app-pwa-modal',
  standalone: true,
  template: `
    @if (pwa.isModalOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwa-modal-title"
        (click)="onBackdropClick($event)"
      >
        <div class="bg-surface-900 border border-surface-700 rounded-t-3xl sm:rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl">
          <div class="flex items-start justify-between gap-3">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-brand-400">Progressive Web App</span>
              <h2 id="pwa-modal-title" class="text-lg font-extrabold text-white">Salvar como App no Celular</h2>
            </div>
            <button
              type="button"
              (click)="pwa.closeModal()"
              class="p-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-zinc-300 transition active:scale-95"
              aria-label="Fechar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M18 6 6 18"></path>
                <path d="m6 6 12 12"></path>
              </svg>
            </button>
          </div>

          <div class="grid grid-cols-2 gap-2 mt-4">
            <button
              type="button"
              (click)="osTab.set('android')"
              [class]="osTabClass('android')"
            >
              Android (Chrome)
            </button>
            <button
              type="button"
              (click)="osTab.set('ios')"
              [class]="osTabClass('ios')"
            >
              iPhone (Safari)
            </button>
          </div>

          @if (osTab() === 'android') {
            <div class="mt-3 p-3.5 rounded-2xl bg-surface-950 border border-surface-800 space-y-2.5">
              <div class="flex items-start gap-2.5 text-xs text-zinc-300">
                <span class="w-5 h-5 rounded-full bg-brand-500 text-zinc-950 font-extrabold inline-flex items-center justify-center shrink-0">1</span>
                <p>Toque no menu <strong>⋮</strong> (três pontos) no canto superior direito do Chrome.</p>
              </div>
              <div class="flex items-start gap-2.5 text-xs text-zinc-300">
                <span class="w-5 h-5 rounded-full bg-brand-500 text-zinc-950 font-extrabold inline-flex items-center justify-center shrink-0">2</span>
                <p>Escolha <strong>“Adicionar à tela inicial”</strong> ou <strong>“Instalar app”</strong>.</p>
              </div>
              <div class="flex items-start gap-2.5 text-xs text-zinc-300">
                <span class="w-5 h-5 rounded-full bg-brand-500 text-zinc-950 font-extrabold inline-flex items-center justify-center shrink-0">3</span>
                <p>Toque em <strong>Confirmar / Instalar</strong>. O ícone laranja aparecerá na sua tela inicial.</p>
              </div>
            </div>
          } @else {
            <div class="mt-3 p-3.5 rounded-2xl bg-surface-950 border border-surface-800 space-y-2.5">
              <div class="flex items-start gap-2.5 text-xs text-zinc-300">
                <span class="w-5 h-5 rounded-full bg-brand-500 text-zinc-950 font-extrabold inline-flex items-center justify-center shrink-0">1</span>
                <p>Abra a página no <strong>Safari</strong> e toque no botão <strong>Compartilhar</strong> (quadrado com seta para cima).</p>
              </div>
              <div class="flex items-start gap-2.5 text-xs text-zinc-300">
                <span class="w-5 h-5 rounded-full bg-brand-500 text-zinc-950 font-extrabold inline-flex items-center justify-center shrink-0">2</span>
                <p>Role para baixo e toque em <strong>“Adicionar à Tela de Início”</strong>.</p>
              </div>
              <div class="flex items-start gap-2.5 text-xs text-zinc-300">
                <span class="w-5 h-5 rounded-full bg-brand-500 text-zinc-950 font-extrabold inline-flex items-center justify-center shrink-0">3</span>
                <p>Toque em <strong>Adicionar</strong> no canto superior direito para salvar como app.</p>
              </div>
            </div>
          }

          <div class="mt-3 p-3 rounded-xl bg-brand-500/10 border border-brand-500/30 text-[11px] text-orange-200 leading-relaxed">
            <strong>Modo offline automático:</strong> esta versão Angular já inclui <code>Service Worker</code> integrado. Basta abrir pelo link HTTPS e instalar na tela inicial — não é necessário baixar nenhum arquivo manualmente.
          </div>

          <div class="mt-4 pt-4 border-t border-surface-800">
            <h3 class="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Backup dos seus dados</h3>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                (click)="state.exportBackup()"
                class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-brand-500/15 hover:bg-brand-500/25 text-brand-300 border border-brand-500/40 transition active:scale-95"
              >
                Baixar Backup (.json)
              </button>
              <label class="cursor-pointer flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-surface-800 hover:bg-surface-700 text-zinc-200 border border-surface-700 transition active:scale-95">
                Importar Backup
                <input
                  type="file"
                  accept="application/json,.json"
                  class="hidden"
                  (change)="onImportFile($event)"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class PwaModalComponent {
  readonly pwa = inject(PwaService);
  readonly state = inject(WorkoutStateService);
  private readonly toast = inject(ToastService);

  readonly osTab = signal<'android' | 'ios'>('android');

  constructor() {
    effect(() => {
      if (this.pwa.isModalOpen()) {
        this.osTab.set(this.pwa.isIOS() ? 'ios' : 'android');
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.pwa.isModalOpen()) {
      this.pwa.closeModal();
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.pwa.closeModal();
    }
  }

  osTabClass(os: 'android' | 'ios'): string {
    const base = 'py-2 px-3 rounded-xl text-xs font-bold border transition';
    return this.osTab() === os
      ? `${base} bg-brand-500 border-brand-400 text-zinc-950`
      : `${base} bg-surface-950 border-surface-700 text-zinc-400 hover:text-white`;
  }

  onImportFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.state.importBackup(String(reader.result ?? ''));
      input.value = '';
    };
    reader.onerror = () => {
      this.toast.show('Não foi possível ler o arquivo selecionado.', true);
      input.value = '';
    };
    reader.readAsText(file);
  }
}
