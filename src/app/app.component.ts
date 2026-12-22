import { Component, inject } from '@angular/core';
import { ConfirmModalComponent } from './components/confirm-modal/confirm-modal.component';
import { ExerciseCardComponent } from './components/exercise-card/exercise-card.component';
import { HeaderComponent } from './components/header/header.component';
import { HistorySectionComponent } from './components/history-section/history-section.component';
import { PwaModalComponent } from './components/pwa-modal/pwa-modal.component';
import { TimerBarComponent } from './components/timer-bar/timer-bar.component';
import { ToastComponent } from './components/toast/toast.component';
import { WorkoutLogCardComponent } from './components/workout-log-card/workout-log-card.component';
import { WorkoutStateService } from './services/workout-state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    HeaderComponent,
    WorkoutLogCardComponent,
    ExerciseCardComponent,
    HistorySectionComponent,
    TimerBarComponent,
    PwaModalComponent,
    ConfirmModalComponent,
    ToastComponent,
  ],
  template: `
    <app-header />

    <main class="max-w-3xl mx-auto px-4 py-4 space-y-4">
      @if (state.activeSplit(); as split) {
        <app-workout-log-card />

        <section class="space-y-4" aria-label="Lista de exercícios">
          @for (exercise of split.exercises; track exercise.id; let i = $index) {
            <app-exercise-card [exercise]="exercise" [index]="i" />
          }
        </section>
      } @else {
        <app-history-section />
      }
    </main>

    <app-timer-bar />
    <app-pwa-modal />
    <app-confirm-modal />
    <app-toast />
  `,
})
export class AppComponent {
  readonly state = inject(WorkoutStateService);
}
