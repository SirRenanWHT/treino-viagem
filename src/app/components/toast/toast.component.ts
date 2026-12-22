import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div
      class="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-opacity duration-300"
      [class.opacity-0]="!toast.state().visible"
      [class.opacity-100]="toast.state().visible"
      role="status"
      aria-live="polite"
    >
      <div
        class="text-zinc-950 text-xs font-extrabold px-4 py-2.5 rounded-full shadow-xl shadow-black/60 whitespace-nowrap"
        [class]="toast.state().isWarning ? 'bg-amber-400' : 'bg-brand-500'"
      >
        {{ toast.state().message }}
      </div>
    </div>
  `,
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
