import { Component, inject } from '@angular/core';
import { TimerService } from '../../services/timer.service';

@Component({
  selector: 'app-timer-bar',
  standalone: true,
  template: `
    <aside
      class="fixed bottom-0 inset-x-0 z-40 bg-surface-900/95 backdrop-blur-xl border-t border-surface-700 shadow-2xl shadow-black/70 safe-bottom"
      [class.timer-finished]="timer.isFinished()"
      aria-label="Cronômetro de descanso e isometria"
    >
      <div class="max-w-3xl mx-auto px-4 pt-3">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div class="flex items-center justify-between sm:justify-start gap-3">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center text-brand-400 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="13" r="8"></circle>
                  <path d="M12 9v4l2 2"></path>
                  <path d="M5 3 2 6"></path>
                  <path d="m22 6-3-3"></path>
                  <path d="M9 2h6"></path>
                </svg>
              </div>
              <div>
                <div class="text-[10px] font-bold uppercase tracking-wider text-zinc-400 leading-none">
                  Descanso &amp; Isometria
                </div>
                <div class="text-2xl font-extrabold tabular-nums text-white tracking-tight leading-tight">
                  {{ timer.display() }}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                (click)="timer.toggleStartPause()"
                class="px-3.5 py-2 text-xs font-bold rounded-xl bg-brand-500 hover:bg-brand-600 text-zinc-950 shadow-md shadow-brand-950/50 transition active:scale-95"
              >
                {{ timer.isRunning() ? 'Pausar' : 'Iniciar' }}
              </button>
              <button
                type="button"
                (click)="timer.reset()"
                class="px-3 py-2 text-xs font-semibold rounded-xl bg-surface-800 hover:bg-surface-700 text-zinc-200 border border-surface-700 transition active:scale-95"
              >
                Zerar
              </button>
            </div>
          </div>

          <div class="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              (click)="timer.startPreset(3)"
              class="py-2 px-1 text-xs font-bold rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 transition active:scale-95"
            >
              3s iso
            </button>
            @for (preset of standardPresets; track preset) {
              <button
                type="button"
                (click)="timer.startPreset(preset)"
                class="py-2 px-1 text-xs font-semibold rounded-lg bg-surface-800 hover:bg-surface-700 text-zinc-200 border border-surface-700 transition active:scale-95"
              >
                {{ preset }}s
              </button>
            }
          </div>
        </div>
      </div>
    </aside>
  `,
})
export class TimerBarComponent {
  readonly timer = inject(TimerService);
  readonly standardPresets = [30, 45, 60, 90];
}
