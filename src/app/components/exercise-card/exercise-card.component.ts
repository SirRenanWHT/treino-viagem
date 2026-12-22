import { Component, computed, inject, input } from '@angular/core';
import { Exercise } from '../../models/workout.model';
import { TimerService } from '../../services/timer.service';
import { WorkoutStateService } from '../../services/workout-state.service';

@Component({
  selector: 'app-exercise-card',
  standalone: true,
  template: `
    <article
      class="rounded-2xl border p-4 sm:p-5 transition-all duration-200"
      [class]="allDone()
        ? 'bg-surface-900/60 border-brand-500/40'
        : 'bg-surface-900 border-surface-800 hover:border-surface-700'"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-brand-500/15 text-brand-400 text-xs font-extrabold shrink-0">
              {{ index() + 1 }}
            </span>
            <h3
              class="text-sm sm:text-base font-bold leading-snug"
              [class]="allDone() ? 'line-through decoration-brand-500/70 text-zinc-400' : 'text-white'"
            >
              {{ exercise().name }}
            </h3>
          </div>

          <details class="mt-2 group">
            <summary class="text-xs text-zinc-400 hover:text-amber-400 cursor-pointer list-none inline-flex items-center gap-1 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 transition-transform group-open:rotate-90 text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6"></path>
              </svg>
              Alternativa sem máquina
            </summary>
            <p class="mt-1.5 pl-3 text-xs text-amber-200/90 border-l-2 border-brand-500/50">
              {{ exercise().alt }}
            </p>
          </details>
        </div>

        @if (exercise().videoUrl) {
          <a
            [href]="exercise().videoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-400 border border-red-500/30 transition-colors active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"></path>
            </svg>
            <span>Ver vídeo</span>
          </a>
        } @else {
          <span class="shrink-0 inline-flex items-center px-2.5 py-1.5 text-[10px] font-semibold rounded-xl bg-surface-800 text-zinc-400 border border-surface-700">
            Mobilidade
          </span>
        }
      </div>

      <div class="grid grid-cols-3 gap-2 mt-3.5">
        <div class="bg-surface-950/70 border border-surface-800 rounded-xl px-2 py-2 text-center">
          <div class="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Séries × Reps</div>
          <div class="text-xs sm:text-sm font-bold text-white mt-0.5">{{ exercise().sets }} × {{ exercise().reps }}</div>
        </div>
        <div class="bg-brand-500/10 border border-brand-500/30 rounded-xl px-2 py-2 text-center">
          <div class="text-[10px] uppercase tracking-wider text-brand-400 font-semibold">Isometria</div>
          <div class="text-xs sm:text-sm font-bold text-orange-200 mt-0.5">{{ exercise().isometry }}</div>
        </div>
        <button
          type="button"
          (click)="startRestTimer()"
          class="bg-surface-950/70 hover:bg-surface-800 border border-surface-800 hover:border-brand-500/50 rounded-xl px-2 py-2 text-center transition-colors active:scale-95"
          [attr.title]="'Iniciar cronômetro de descanso: ' + exercise().rest"
        >
          <div class="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Descanso ⏱</div>
          <div class="text-xs sm:text-sm font-bold text-white mt-0.5">{{ exercise().rest }}</div>
        </button>
      </div>

      <div class="grid gap-2 mt-3.5" [class]="setsGridClass()">
        @for (setNum of setNumbers(); track setNum) {
          <label
            class="cursor-pointer select-none flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-bold transition-all active:scale-95"
            [class]="isChecked(setNum)
              ? 'bg-brand-500/20 border-brand-500 text-brand-300'
              : 'bg-surface-950/70 border-surface-700 text-zinc-400 hover:border-zinc-500'"
          >
            <input
              type="checkbox"
              class="w-4 h-4 rounded accent-orange-500 cursor-pointer"
              [checked]="isChecked(setNum)"
              (change)="onToggleSet(setNum, $event)"
            />
            Série {{ setNum }}
          </label>
        }
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mt-3.5 pt-3 border-t border-surface-800">
        <div class="sm:col-span-4">
          <label
            [attr.for]="'weight-' + exercise().id"
            class="block text-[10px] uppercase tracking-wider font-semibold text-zinc-500 mb-1"
          >
            Carga (kg)
          </label>
          <input
            [id]="'weight-' + exercise().id"
            type="text"
            inputmode="decimal"
            [value]="weight()"
            (input)="onWeightInput($event)"
            placeholder="Ex: 20"
            class="w-full bg-surface-950 border border-surface-700 focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-600 outline-none"
          />
        </div>
        <div class="sm:col-span-8">
          <label
            [attr.for]="'note-' + exercise().id"
            class="block text-[10px] uppercase tracking-wider font-semibold text-zinc-500 mb-1"
          >
            Observações rápidas
          </label>
          <input
            [id]="'note-' + exercise().id"
            type="text"
            [value]="note()"
            (input)="onNoteInput($event)"
            placeholder="Ex: banco reto, pegada fechada..."
            class="w-full bg-surface-950 border border-surface-700 focus:border-brand-500 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-600 outline-none"
          />
        </div>
      </div>
    </article>
  `,
})
export class ExerciseCardComponent {
  readonly state = inject(WorkoutStateService);
  private readonly timer = inject(TimerService);

  readonly exercise = input.required<Exercise>();
  readonly index = input.required<number>();

  readonly setNumbers = computed(() =>
    Array.from({ length: this.exercise().sets }, (_, i) => i + 1)
  );

  readonly setsGridClass = computed(() => {
    const sets = this.exercise().sets;
    if (sets === 2) return 'grid-cols-2';
    if (sets === 4) return 'grid-cols-2 sm:grid-cols-4';
    return 'grid-cols-3';
  });

  readonly allDone = computed(() => {
    const ex = this.exercise();
    const checks = this.state.appState().checks;
    for (let s = 1; s <= ex.sets; s++) {
      if (!checks[`${ex.id}_${s}`]) return false;
    }
    return true;
  });

  readonly weight = computed(() => this.state.appState().weights[this.exercise().id] ?? '');
  readonly note = computed(() => this.state.appState().notes[this.exercise().id] ?? '');

  isChecked(setNum: number): boolean {
    return this.state.isSetChecked(this.exercise().id, setNum);
  }

  onToggleSet(setNum: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.state.toggleSet(this.exercise().id, setNum, input.checked);
  }

  onWeightInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.state.updateWeight(this.exercise().id, input.value);
  }

  onNoteInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.state.updateNote(this.exercise().id, input.value);
  }

  startRestTimer(): void {
    this.timer.startPreset(this.exercise().restSeconds);
  }
}
