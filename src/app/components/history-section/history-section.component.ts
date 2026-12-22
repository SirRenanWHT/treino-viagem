import { Component, computed, inject, signal } from '@angular/core';
import { WORKOUT_DATA } from '../../data/workouts.data';
import { HistoryEntry, SplitKey } from '../../models/workout.model';
import { WorkoutStateService } from '../../services/workout-state.service';
import { formatDateBR, getTodayISO } from '../../utils/date.util';

interface CalendarDay {
  day: number;
  iso: string;
  isToday: boolean;
  isSelected: boolean;
  entries: HistoryEntry[];
  uniqueSplits: SplitKey[];
}

@Component({
  selector: 'app-history-section',
  standalone: true,
  template: `
    <section class="space-y-5">
      <!-- Estatísticas -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div class="rounded-2xl bg-surface-900 border border-surface-800 p-3.5">
          <div class="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Dias treinados</div>
          <div class="text-2xl font-extrabold text-white mt-1">{{ state.stats().totalDays }}</div>
        </div>
        <div class="rounded-2xl bg-surface-900 border border-surface-800 p-3.5">
          <div class="text-[10px] font-bold uppercase tracking-wider text-brand-400">Nesta semana</div>
          <div class="text-2xl font-extrabold text-brand-400 mt-1">{{ state.stats().thisWeek }}</div>
        </div>
        <div class="rounded-2xl bg-surface-900 border border-surface-800 p-3.5">
          <div class="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Sequência atual</div>
          <div class="text-2xl font-extrabold text-amber-400 mt-1">{{ state.stats().streak }}d</div>
        </div>
        <div class="rounded-2xl bg-surface-900 border border-surface-800 p-3.5">
          <div class="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Por parcela</div>
          <div class="flex items-center gap-1.5 mt-1.5 flex-wrap">
            <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">
              A: {{ state.stats().counts.A }}
            </span>
            <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
              B: {{ state.stats().counts.B }}
            </span>
            <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              C: {{ state.stats().counts.C }}
            </span>
          </div>
        </div>
      </div>

      <!-- Calendário Mensal -->
      <div class="rounded-2xl bg-surface-900 border border-surface-800 p-4">
        <div class="flex items-center justify-between mb-4">
          <button
            type="button"
            (click)="prevMonth()"
            class="p-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-zinc-300 transition active:scale-95"
            aria-label="Mês anterior"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6"></path>
            </svg>
          </button>
          <h3 class="text-sm sm:text-base font-extrabold text-white capitalize">{{ monthLabel() }}</h3>
          <button
            type="button"
            (click)="nextMonth()"
            class="p-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-zinc-300 transition active:scale-95"
            aria-label="Próximo mês"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6"></path>
            </svg>
          </button>
        </div>

        <div class="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
          <div>Dom</div><div>Seg</div><div>Ter</div><div>Qua</div><div>Qui</div><div>Sex</div><div>Sáb</div>
        </div>

        <div class="grid grid-cols-7 gap-1.5">
          @for (slot of leadingBlanks(); track slot) {
            <div></div>
          }
          @for (cell of calendarDays(); track cell.iso) {
            <button
              type="button"
              (click)="selectDay(cell.iso)"
              class="aspect-square rounded-xl border flex flex-col items-center justify-between p-1 transition-all active:scale-95"
              [class]="cell.isSelected
                ? 'bg-brand-500/20 border-brand-500 ring-1 ring-brand-500'
                : cell.entries.length > 0
                  ? 'bg-surface-800 border-surface-700 hover:border-brand-500/60'
                  : 'bg-surface-950/60 border-surface-800/80 hover:border-surface-700'"
            >
              <span
                class="text-[11px] font-bold leading-none mt-0.5"
                [class]="cell.isToday
                  ? 'text-brand-400 underline underline-offset-2'
                  : cell.entries.length > 0
                    ? 'text-white'
                    : 'text-zinc-500'"
              >
                {{ cell.day }}
              </span>
              <div class="flex items-center justify-center gap-0.5 flex-wrap w-full">
                @for (sp of cell.uniqueSplits; track sp) {
                  <span
                    class="w-4 h-4 rounded-md text-[9px] font-extrabold inline-flex items-center justify-center"
                    [class]="dotClass(sp)"
                  >
                    {{ sp }}
                  </span>
                }
              </div>
            </button>
          }
        </div>

        <div class="mt-4 pt-4 border-t border-surface-800">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div>
              <div class="text-xs font-bold text-white">{{ selectedDayTitle() }}</div>
              <div class="text-[11px] text-zinc-400">{{ selectedDaySummary() }}</div>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mr-1">Adicionar:</span>
              <button
                type="button"
                (click)="quickAdd('A')"
                class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/40 transition active:scale-95"
              >+ A</button>
              <button
                type="button"
                (click)="quickAdd('B')"
                class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 transition active:scale-95"
              >+ B</button>
              <button
                type="button"
                (click)="quickAdd('C')"
                class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 transition active:scale-95"
              >+ C</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Lista Cronológica -->
      <div class="rounded-2xl bg-surface-900 border border-surface-800 p-4">
        <div class="flex items-center justify-between gap-2 mb-3.5">
          <h3 class="text-sm font-extrabold text-white">Registros salvos</h3>
          <button
            type="button"
            (click)="state.clearHistory()"
            class="px-3 py-1.5 text-[11px] font-semibold rounded-lg bg-surface-800 hover:bg-red-950/60 text-zinc-300 hover:text-red-300 border border-surface-700 hover:border-red-800/70 transition active:scale-95"
          >
            Limpar histórico
          </button>
        </div>

        @if (state.sortedHistory().length === 0) {
          <div class="text-center py-8 px-4 rounded-xl bg-surface-950/60 border border-dashed border-surface-800">
            <p class="text-sm font-semibold text-zinc-400">Nenhum treino registrado ainda.</p>
            <p class="text-xs text-zinc-500 mt-1">Conclua uma parcela e clique em “Marcar Treino como Feito”.</p>
          </div>
        } @else {
          <div class="space-y-2.5">
            @for (item of state.sortedHistory(); track item.id) {
              <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-950/70 border border-surface-800">
                <div class="flex items-center gap-3 min-w-0">
                  <span
                    class="shrink-0 w-9 h-9 rounded-xl border font-extrabold text-sm inline-flex items-center justify-center"
                    [class]="badgeClass(item.split)"
                  >
                    {{ item.split }}
                  </span>
                  <div class="min-w-0">
                    <div class="text-xs sm:text-sm font-bold text-white truncate">{{ formatDate(item.date) }}</div>
                    <div class="text-[11px] text-zinc-400 truncate">
                      {{ item.splitName }} • {{ item.completedAt || '--:--' }}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  (click)="state.removeHistoryEntry(item.id)"
                  class="shrink-0 p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/50 transition active:scale-95"
                  title="Remover registro"
                  aria-label="Remover registro"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class HistorySectionComponent {
  readonly state = inject(WorkoutStateService);

  private readonly now = new Date();
  readonly calYear = signal(this.now.getFullYear());
  readonly calMonth = signal(this.now.getMonth());
  readonly selectedDate = signal(getTodayISO());

  private readonly entriesByDate = computed(() => {
    const map = new Map<string, HistoryEntry[]>();
    for (const item of this.state.history()) {
      const list = map.get(item.date) ?? [];
      list.push(item);
      map.set(item.date, list);
    }
    return map;
  });

  readonly monthLabel = computed(() =>
    new Date(this.calYear(), this.calMonth(), 1).toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    })
  );

  readonly leadingBlanks = computed(() => {
    const firstDay = new Date(this.calYear(), this.calMonth(), 1).getDay();
    return Array.from({ length: firstDay }, (_, i) => i);
  });

  readonly calendarDays = computed<CalendarDay[]>(() => {
    const year = this.calYear();
    const month = this.calMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayISO = getTodayISO();
    const selected = this.selectedDate();
    const byDate = this.entriesByDate();

    const days: CalendarDay[] = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const entries = byDate.get(iso) ?? [];
      const uniqueSplits = [...new Set(entries.map((e) => e.split))].sort() as SplitKey[];
      days.push({
        day,
        iso,
        isToday: iso === todayISO,
        isSelected: iso === selected,
        entries,
        uniqueSplits,
      });
    }
    return days;
  });

  readonly selectedDayTitle = computed(() => formatDateBR(this.selectedDate()));

  readonly selectedDaySummary = computed(() => {
    const entries = this.entriesByDate().get(this.selectedDate()) ?? [];
    if (entries.length === 0) return 'Nenhum treino registrado neste dia.';
    return entries.map((e) => `Parcela ${e.split} (${e.completedAt})`).join(' • ');
  });

  prevMonth(): void {
    const m = this.calMonth() - 1;
    if (m < 0) {
      this.calMonth.set(11);
      this.calYear.update((y) => y - 1);
    } else {
      this.calMonth.set(m);
    }
  }

  nextMonth(): void {
    const m = this.calMonth() + 1;
    if (m > 11) {
      this.calMonth.set(0);
      this.calYear.update((y) => y + 1);
    } else {
      this.calMonth.set(m);
    }
  }

  selectDay(iso: string): void {
    this.selectedDate.set(iso);
  }

  quickAdd(split: SplitKey): void {
    this.state.addHistoryEntry(this.selectedDate(), split, false);
  }

  formatDate(iso: string): string {
    return formatDateBR(iso);
  }

  dotClass(split: SplitKey): string {
    return WORKOUT_DATA[split]?.dotClass ?? 'bg-zinc-400 text-zinc-950';
  }

  badgeClass(split: SplitKey): string {
    return WORKOUT_DATA[split]?.badgeClass ?? 'bg-zinc-700 text-zinc-200 border-zinc-600';
  }
}
