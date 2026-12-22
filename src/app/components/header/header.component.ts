import { Component, inject } from '@angular/core';
import { SPLIT_KEYS, WORKOUT_DATA } from '../../data/workouts.data';
import { SplitKey, TabKey } from '../../models/workout.model';
import { PwaService } from '../../services/pwa.service';
import { WorkoutStateService } from '../../services/workout-state.service';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="sticky top-0 z-30 bg-surface-950/90 backdrop-blur-lg border-b border-surface-800">
      <div class="max-w-3xl mx-auto px-4 pt-3.5 pb-3">
        <div class="flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-500">
              <span class="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
              Modo Viagem • Isometria
            </div>
            <h1 class="text-lg sm:text-2xl font-extrabold tracking-tight text-white truncate">
              Meu Treino Adaptado
            </h1>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              (click)="pwa.promptInstallOrOpenModal()"
              class="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-bold text-zinc-950 bg-brand-500 hover:bg-brand-400 rounded-xl shadow-md shadow-brand-950/40 transition-all active:scale-95"
              title="Salvar como aplicativo no celular"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect width="14" height="20" x="5" y="2" rx="2" ry="2"></rect>
                <path d="M12 18h.01"></path>
                <path d="M12 6v6"></path>
                <path d="m9 9 3 3 3-3"></path>
              </svg>
              <span>Instalar App</span>
            </button>

            @if (state.currentTab() !== 'H') {
              <button
                type="button"
                (click)="state.resetCurrentSplit()"
                class="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-zinc-300 bg-surface-900 hover:bg-red-950/60 hover:text-red-300 border border-surface-700 hover:border-red-800/70 rounded-xl transition-colors active:scale-95"
                title="Limpar checks da parcela atual"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                  <path d="M3 3v5h5"></path>
                </svg>
                <span class="hidden sm:inline">Resetar Treino</span>
              </button>
            }
          </div>
        </div>

        <nav class="grid grid-cols-4 gap-2 mt-3.5" aria-label="Navegação do treino">
          @for (split of splitKeys; track split) {
            <button
              type="button"
              (click)="selectTab(split)"
              [attr.aria-current]="state.currentTab() === split ? 'page' : null"
              [class]="tabClass(split)"
            >
              <span class="text-xs sm:text-sm font-bold">Parcela {{ split }}</span>
              <span class="text-[10px] opacity-80 truncate max-w-full">{{ workouts[split].navLabel }}</span>
            </button>
          }

          <button
            type="button"
            (click)="selectTab('H')"
            [attr.aria-current]="state.currentTab() === 'H' ? 'page' : null"
            [class]="tabClass('H')"
          >
            <span class="text-xs sm:text-sm font-bold">Histórico</span>
            <span class="text-[10px] font-semibold opacity-90">{{ state.historyBadgeText() }}</span>
          </button>
        </nav>

        @if (state.activeSplit(); as active) {
          <div class="mt-3">
            <div class="flex items-center justify-between text-xs mb-1.5">
              <span class="font-medium text-zinc-400 truncate pr-2">{{ active.title }}</span>
              <span class="font-bold text-brand-400 whitespace-nowrap">
                {{ state.progress().done }}/{{ state.progress().total }} séries ({{ state.progress().pct }}%)
              </span>
            </div>
            <div class="w-full h-2 bg-surface-800 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-brand-600 to-brand-amber rounded-full transition-all duration-300"
                [style.width.%]="state.progress().pct"
              ></div>
            </div>
          </div>
        }
      </div>
    </header>
  `,
})
export class HeaderComponent {
  readonly state = inject(WorkoutStateService);
  readonly pwa = inject(PwaService);
  readonly splitKeys: SplitKey[] = SPLIT_KEYS;
  readonly workouts = WORKOUT_DATA;

  selectTab(tab: TabKey): void {
    this.state.setTab(tab);
  }

  tabClass(tab: TabKey): string {
    const base = 'flex flex-col items-center justify-center py-2 px-1 rounded-xl border text-center transition-all active:scale-95';
    return this.state.currentTab() === tab
      ? `${base} bg-brand-500 border-brand-400 text-zinc-950 shadow-lg shadow-brand-950/50`
      : `${base} bg-surface-900 border-surface-800 text-zinc-400 hover:bg-surface-800 hover:text-zinc-200`;
  }
}
