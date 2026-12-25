import { Component, HostListener, computed, effect, inject, signal } from '@angular/core';
import {
  BrowserEnvironment,
  BrowserGuideKey,
  GuideCategory,
  PwaService,
} from '../../services/pwa.service';
import { ToastService } from '../../services/toast.service';
import { WorkoutStateService } from '../../services/workout-state.service';

interface InstallGuide {
  title: string;
  steps: { action: string; detail: string }[];
  note?: string;
}

const INSTALL_GUIDES: Record<BrowserGuideKey, InstallGuide> = {
  'safari-ios': {
    title: 'Safari no iPhone / iPad',
    steps: [
      { action: 'Toque em Compartilhar', detail: 'Ícone de quadrado com seta para cima na barra inferior (ou superior no iPad).' },
      { action: 'Escolha “Adicionar à Tela de Início”', detail: 'Role a lista de ações até encontrar essa opção.' },
      { action: 'Confirme tocando em “Adicionar”', detail: 'O ícone laranja do Treino aparecerá na sua Tela de Início.' },
    ],
  },
  'chrome-ios': {
    title: 'Chrome no iPhone / iPad',
    steps: [
      { action: 'Toque em Compartilhar', detail: 'Ícone de quadrado com seta para cima no canto superior direito (barra de endereço).' },
      { action: 'Toque em “Adicionar à Tela de Início”', detail: 'Se não aparecer de imediato, role o menu para baixo.' },
      { action: 'Confirme em “Adicionar”', detail: 'O app será salvo na sua Tela de Início.' },
    ],
    note: 'Para melhor compatibilidade com modo offline no iOS, também é possível abrir o link no Safari.',
  },
  'firefox-ios': {
    title: 'Firefox no iPhone / iPad',
    steps: [
      { action: 'Abra o menu ☰ e toque em “Compartilhar”', detail: 'Ou toque no ícone de compartilhamento na barra inferior.' },
      { action: 'Selecione “Adicionar à Tela de Início”', detail: 'Role as opções do sistema se necessário.' },
      { action: 'Toque em “Adicionar”', detail: 'O ícone laranja ficará salvo na sua Tela de Início.' },
    ],
    note: 'Se a opção não aparecer no Firefox iOS, abra este link no Safari.',
  },
  'edge-ios': {
    title: 'Edge no iPhone / iPad',
    steps: [
      { action: 'Toque em Compartilhar', detail: 'Abra o menu ⋯ na barra inferior e escolha “Compartilhar”.' },
      { action: 'Escolha “Adicionar à Tela de Início”', detail: 'Role o menu do sistema até encontrar a opção.' },
      { action: 'Confirme em “Adicionar”', detail: 'O atalho aparecerá na Tela de Início.' },
    ],
  },
  'chrome-android': {
    title: 'Chrome no Android',
    steps: [
      { action: 'Toque no menu ⋮', detail: 'No canto superior direito da barra do Chrome.' },
      { action: 'Toque em “Instalar app” ou “Adicionar à tela inicial”', detail: 'Se aparecer “Instalar app”, prefira essa opção para modo aplicativo completo.' },
      { action: 'Confirme em “Instalar”', detail: 'O ícone laranja aparecerá na sua tela inicial e gaveta de apps.' },
    ],
  },
  'samsung-android': {
    title: 'Samsung Internet',
    steps: [
      { action: 'Toque no menu ☰', detail: 'No canto inferior direito do Samsung Internet.' },
      { action: 'Toque em “Adicionar página a” → “Tela inicial”', detail: 'Você também pode tocar no ícone de seta para baixo na barra de endereço.' },
      { action: 'Confirme em “Adicionar” / “Instalar”', detail: 'O ícone laranja será criado na tela inicial.' },
    ],
  },
  'edge-android': {
    title: 'Microsoft Edge no Android',
    steps: [
      { action: 'Toque no menu ⋯', detail: 'Na barra inferior do Microsoft Edge.' },
      { action: 'Toque em “Adicionar ao telefone”', detail: 'Em seguida, selecione “Instalar” se disponível.' },
      { action: 'Confirme a instalação', detail: 'O app ficará disponível na sua tela inicial.' },
    ],
  },
  'firefox-android': {
    title: 'Firefox no Android',
    steps: [
      { action: 'Toque no menu ⋮', detail: 'No canto superior direito (ou inferior) do Firefox.' },
      { action: 'Toque em “Instalar” ou “Adicionar à tela inicial”', detail: 'A opção fica logo nas primeiras linhas do menu.' },
      { action: 'Confirme em “Adicionar”', detail: 'O ícone laranja será adicionado à sua tela inicial.' },
    ],
  },
  'opera-android': {
    title: 'Opera no Android',
    steps: [
      { action: 'Toque no menu ⋮', detail: 'No canto superior direito do Opera.' },
      { action: 'Escolha “Adicionar à tela inicial”', detail: 'Ou “Instalar” caso apareça a opção de app.' },
      { action: 'Confirme tocando em “Adicionar”', detail: 'O atalho aparecerá na sua tela inicial.' },
    ],
  },
  'chrome-desktop': {
    title: 'Google Chrome (Desktop)',
    steps: [
      { action: 'Procure o ícone de instalação na barra de endereço', detail: 'No canto direito da URL (monitor com seta para baixo).' },
      { action: 'Ou abra o menu ⋮ → “Transmitir, salvar e compartilhar”', detail: 'Selecione “Instalar página como app...”.' },
      { action: 'Clique em “Instalar”', detail: 'O Treino abrirá em uma janela própria.' },
    ],
  },
  'edge-desktop': {
    title: 'Microsoft Edge (Desktop)',
    steps: [
      { action: 'Clique no ícone de app disponível na barra de endereço', detail: 'Ou abra o menu ⋯ → “Aplicativos”.' },
      { action: 'Selecione “Instalar este site como um aplicativo”', detail: 'Confirme o nome do aplicativo.' },
      { action: 'Clique em “Instalar”', detail: 'O app ficará acessível pelo menu Iniciar / barra de tarefas.' },
    ],
  },
  'safari-desktop': {
    title: 'Safari (Mac)',
    steps: [
      { action: 'Abra o menu “Arquivo” no topo da tela', detail: 'Ou clique no ícone de Compartilhar na barra do Safari.' },
      { action: 'Clique em “Adicionar ao Dock…”', detail: 'Disponível no macOS Sonoma (14) ou superior.' },
      { action: 'Confirme clicando em “Adicionar”', detail: 'O app aparecerá diretamente no seu Dock.' },
    ],
  },
  'firefox-desktop': {
    title: 'Firefox (Desktop)',
    steps: [
      { action: 'O Firefox desktop não suporta instalação nativa de PWA', detail: 'Você ainda pode usar normalmente pelo navegador com modo offline ativo.' },
      { action: 'Para instalar como janela separada', detail: 'Abra este endereço no Google Chrome, Microsoft Edge ou Safari (Mac).' },
    ],
  },
  'in-app': {
    title: 'Abra no navegador padrão',
    steps: [
      { action: 'Você está em um navegador interno de aplicativo', detail: 'Ex.: WhatsApp, Instagram ou Facebook — eles bloqueiam a instalação de apps.' },
      { action: 'Toque em ⋮ / ⋯ ou Compartilhar', detail: 'Escolha “Abrir no Chrome” (Android) ou “Abrir no Safari” (iPhone/iPad).' },
      { action: 'Instale pelo navegador principal', detail: 'Depois clique novamente em “Instalar App” para ver o passo a passo.' },
    ],
  },
};

const DEFAULT_GUIDE_BY_CATEGORY: Record<GuideCategory, BrowserGuideKey> = {
  android: 'chrome-android',
  ios: 'safari-ios',
  desktop: 'chrome-desktop',
};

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
              <h2 id="pwa-modal-title" class="text-lg font-extrabold text-white">Salvar como App</h2>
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

          @if (detected().isStandalone) {
            <div class="mt-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 font-semibold">
              ✓ Este app já está instalado e sendo executado em modo aplicativo.
            </div>
          } @else {
            <div class="mt-3 flex items-center gap-2 text-[11px] text-zinc-400">
              <span>Navegador detectado:</span>
              <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-surface-800 border border-surface-700 text-white font-bold">
                {{ detected().label }}
              </span>
            </div>
          }

          <div class="grid grid-cols-3 gap-2 mt-3.5">
            <button type="button" (click)="selectCategory('android')" [class]="categoryTabClass('android')">
              Android
            </button>
            <button type="button" (click)="selectCategory('ios')" [class]="categoryTabClass('ios')">
              iPhone / iPad
            </button>
            <button type="button" (click)="selectCategory('desktop')" [class]="categoryTabClass('desktop')">
              Desktop
            </button>
          </div>

          <div class="mt-3 p-3.5 rounded-2xl bg-surface-950 border border-surface-800 space-y-2.5">
            <div class="text-xs font-extrabold text-brand-400">
              {{ activeGuide().title }}
            </div>

            @for (step of activeGuide().steps; track step.action; let i = $index) {
              <div class="flex items-start gap-2.5 text-xs text-zinc-300">
                <span class="w-5 h-5 rounded-full bg-brand-500 text-zinc-950 font-extrabold inline-flex items-center justify-center shrink-0">
                  {{ i + 1 }}
                </span>
                <div>
                  <p class="font-bold text-white leading-snug">{{ step.action }}</p>
                  <p class="text-[11px] text-zinc-400 mt-0.5 leading-snug">{{ step.detail }}</p>
                </div>
              </div>
            }

            @if (activeGuide().note) {
              <p class="pt-2 border-t border-surface-800 text-[11px] text-amber-200/90 leading-relaxed">
                {{ activeGuide().note }}
              </p>
            }
          </div>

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

  readonly detected = signal<BrowserEnvironment>(this.pwa.detectEnvironment());
  readonly activeCategory = signal<GuideCategory>(this.detected().category);
  readonly activeGuideKey = signal<BrowserGuideKey>(this.detected().guideKey);

  readonly activeGuide = computed(() => INSTALL_GUIDES[this.activeGuideKey()]);

  constructor() {
    effect(() => {
      if (this.pwa.isModalOpen()) {
        const env = this.pwa.detectEnvironment();
        this.detected.set(env);
        this.activeCategory.set(env.category);
        this.activeGuideKey.set(env.guideKey);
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

  selectCategory(category: GuideCategory): void {
    this.activeCategory.set(category);
    const env = this.detected();
    this.activeGuideKey.set(
      env.category === category ? env.guideKey : DEFAULT_GUIDE_BY_CATEGORY[category]
    );
  }

  categoryTabClass(category: GuideCategory): string {
    const base = 'py-2 px-2 rounded-xl text-xs font-bold border transition';
    return this.activeCategory() === category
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
