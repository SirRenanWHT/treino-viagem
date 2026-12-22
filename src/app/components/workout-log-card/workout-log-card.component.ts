import { Component, computed, inject } from '@angular/core';
import { WorkoutStateService } from '../../services/workout-state.service';
import { formatDateBR, getTodayISO } from '../../utils/date.util';

@Component({
  selector: 'app-workout-log-card',
  standalone: true,
  template: `
    <section class="rounded-2xl border border-brand-500/30 bg-gradient-to-br from-brand-500/10 via-surface-900 to-surface-900 p-4 shadow-lg shadow-black/30">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 class="text-sm font-bold text-white flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-brand-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <path d="m9 11 3 3L22 4"></path>
            </svg>
            Registrar Treino Feito
          </h2>
          @if (state.isCurrentSplitLoggedOnDate()) {
            <p class="text-xs text-emerald-400 font-semibold mt-0.5">
              ✓ Parcela {{ state.currentTab() }} já registrada em {{ formattedDate() }}.
            </p>
          } @else {
            <p class="text-xs text-zinc-400 mt-0.5">
              Salve a Parcela {{ state.currentTab() }} na data escolhida no seu histórico local.
            </p>
          }
        </div>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="date"
            [value]="state.logDate()"
            (change)="onDateChange($event)"
            class="bg-surface-950 border border-surface-700 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 rounded-xl px-3 py-2 text-xs font-medium text-white outline-none transition-colors"
            aria-label="Data do treino"
          />
          <button
            type="button"
            (click)="markDone()"
            class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-extrabold rounded-xl bg-brand-500 hover:bg-brand-600 text-zinc-950 shadow-lg shadow-brand-500/20 transition-all active:scale-95 whitespace-nowrap"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Marcar Treino como Feito
          </button>
        </div>
      </div>
    </section>
  `,
})
export class WorkoutLogCardComponent {
  readonly state = inject(WorkoutStateService);
  readonly formattedDate = computed(() => formatDateBR(this.state.logDate() || getTodayISO()));

  onDateChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.state.setLogDate(input.value);
  }

  markDone(): void {
    const tab = this.state.currentTab();
    if (tab === 'H') return;
    this.state.addHistoryEntry(this.state.logDate() || getTodayISO(), tab, false);
  }
}
