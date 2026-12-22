import { Injectable, computed, inject, signal } from '@angular/core';
import { WORKOUT_DATA } from '../data/workouts.data';
import { AppState, HistoryEntry, SplitKey, TabKey, WorkoutStats } from '../models/workout.model';
import { formatDateBR, getCurrentTimeBR, getTodayISO } from '../utils/date.util';
import { ConfirmModalService } from './confirm-modal.service';
import { ToastService } from './toast.service';

const STATE_KEY = 'treino_viagem_state_v1';
const HISTORY_KEY = 'treino_historico';

const EMPTY_STATE: AppState = { checks: {}, weights: {}, notes: {} };
const VALID_SPLITS: ReadonlySet<string> = new Set(['A', 'B', 'C']);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRecordOf<T>(value: unknown, check: (v: unknown) => v is T): value is Record<string, T> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  return Object.values(value).every(check);
}

function isValidAppState(value: unknown): value is AppState {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const obj = value as Record<string, unknown>;
  return (
    isRecordOf(obj['checks'], (v): v is boolean => typeof v === 'boolean') &&
    isRecordOf(obj['weights'], (v): v is string => typeof v === 'string') &&
    isRecordOf(obj['notes'], (v): v is string => typeof v === 'string')
  );
}

function isValidHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item['id'] === 'string' &&
    typeof item['date'] === 'string' &&
    ISO_DATE_RE.test(item['date']) &&
    typeof item['split'] === 'string' &&
    VALID_SPLITS.has(item['split']) &&
    typeof item['splitName'] === 'string' &&
    typeof item['completedAt'] === 'string'
  );
}

@Injectable({ providedIn: 'root' })
export class WorkoutStateService {
  private readonly toast = inject(ToastService);
  private readonly confirmModal = inject(ConfirmModalService);

  readonly currentTab = signal<TabKey>('A');
  readonly logDate = signal<string>(getTodayISO());
  readonly appState = signal<AppState>(this.loadState());
  readonly history = signal<HistoryEntry[]>(this.loadHistory());

  readonly historyCount = computed(() => this.history().length);
  readonly historyBadgeText = computed(() => {
    const n = this.historyCount();
    return `${n} ${n === 1 ? 'treino' : 'treinos'}`;
  });

  readonly activeSplit = computed(() => {
    const tab = this.currentTab();
    return tab === 'H' ? null : WORKOUT_DATA[tab];
  });

  readonly progress = computed(() => {
    const split = this.activeSplit();
    if (!split) return { done: 0, total: 0, pct: 0 };
    const checks = this.appState().checks;
    let total = 0;
    let done = 0;
    for (const ex of split.exercises) {
      total += ex.sets;
      for (let s = 1; s <= ex.sets; s++) {
        if (checks[`${ex.id}_${s}`]) done++;
      }
    }
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done, total, pct };
  });

  readonly isCurrentSplitLoggedOnDate = computed(() => {
    const tab = this.currentTab();
    if (tab === 'H') return false;
    const targetDate = this.logDate() || getTodayISO();
    return this.history().some((item) => item.date === targetDate && item.split === tab);
  });

  readonly stats = computed<WorkoutStats>(() => {
    const entries = this.history();
    const uniqueDates = [...new Set(entries.map((h) => h.date))].sort();
    const totalDays = uniqueDates.length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    let thisWeek = 0;
    const counts: Record<SplitKey, number> = { A: 0, B: 0, C: 0 };

    for (const item of entries) {
      if (counts[item.split] !== undefined) counts[item.split]++;
      const [y, m, d] = item.date.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      if (dt >= startOfWeek && dt <= today) thisWeek++;
    }

    let streak = 0;
    const dateSet = new Set(uniqueDates);
    const cursor = new Date(today);
    if (!dateSet.has(getTodayISO())) cursor.setDate(cursor.getDate() - 1);
    while (true) {
      const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      if (dateSet.has(iso)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    return { totalDays, thisWeek, streak, counts };
  });

  readonly sortedHistory = computed(() =>
    [...this.history()].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return (b.completedAt || '').localeCompare(a.completedAt || '');
    })
  );

  setTab(tab: TabKey): void {
    this.currentTab.set(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  setLogDate(date: string): void {
    this.logDate.set(date || getTodayISO());
  }

  isSetChecked(exerciseId: string, setNumber: number): boolean {
    return !!this.appState().checks[`${exerciseId}_${setNumber}`];
  }

  toggleSet(exerciseId: string, setNumber: number, checked: boolean): void {
    const key = `${exerciseId}_${setNumber}`;
    this.appState.update((prev) => ({
      ...prev,
      checks: { ...prev.checks, [key]: checked },
    }));
    this.saveState();
  }

  updateWeight(exerciseId: string, value: string): void {
    this.appState.update((prev) => ({
      ...prev,
      weights: { ...prev.weights, [exerciseId]: value },
    }));
    this.saveState();
  }

  updateNote(exerciseId: string, value: string): void {
    this.appState.update((prev) => ({
      ...prev,
      notes: { ...prev.notes, [exerciseId]: value },
    }));
    this.saveState();
  }

  resetCurrentSplit(): void {
    const tab = this.currentTab();
    if (tab === 'H') return;
    this.confirmModal.open({
      title: `Resetar Parcela ${tab}?`,
      message: 'Desmarca todas as séries concluídas desta parcela. Suas cargas, observações e histórico serão mantidos.',
      confirmLabel: 'Sim, resetar',
      onConfirm: () => {
        this.appState.update((prev) => {
          const nextChecks = { ...prev.checks };
          for (const ex of WORKOUT_DATA[tab].exercises) {
            for (let s = 1; s <= ex.sets; s++) {
              delete nextChecks[`${ex.id}_${s}`];
            }
          }
          return { ...prev, checks: nextChecks };
        });
        this.saveState();
        this.toast.show(`Séries da Parcela ${tab} resetadas.`);
      },
    });
  }

  addHistoryEntry(dateStr: string, split: SplitKey, forceDuplicate = false): void {
    const exists = this.history().some((item) => item.date === dateStr && item.split === split);
    if (exists && !forceDuplicate) {
      this.confirmModal.open({
        title: 'Parcela já registrada neste dia',
        message: `A Parcela ${split} já foi marcada em ${formatDateBR(dateStr)}. Deseja registrar novamente mesmo assim?`,
        confirmLabel: 'Registrar novamente',
        onConfirm: () => this.addHistoryEntry(dateStr, split, true),
      });
      return;
    }

    const entry: HistoryEntry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      date: dateStr,
      split,
      splitName: WORKOUT_DATA[split].shortName,
      completedAt: getCurrentTimeBR(),
    };

    this.history.update((prev) => [...prev, entry]);
    this.saveHistory();
    this.toast.show(`Parcela ${split} salva em ${formatDateBR(dateStr)}!`);
  }

  removeHistoryEntry(id: string): void {
    this.confirmModal.open({
      title: 'Remover registro?',
      message: 'Este treino será excluído do seu histórico.',
      confirmLabel: 'Excluir',
      onConfirm: () => {
        this.history.update((prev) => prev.filter((item) => item.id !== id));
        this.saveHistory();
        this.toast.show('Registro removido.', true);
      },
    });
  }

  clearHistory(): void {
    if (this.history().length === 0) return;
    this.confirmModal.open({
      title: 'Limpar todo o histórico?',
      message: 'Todos os dias e parcelas registrados serão apagados permanentemente.',
      confirmLabel: 'Limpar tudo',
      onConfirm: () => {
        this.history.set([]);
        this.saveHistory();
        this.toast.show('Histórico limpo.', true);
      },
    });
  }

  exportBackup(): void {
    const payload = {
      exportedAt: new Date().toISOString(),
      treino_historico: this.history(),
      treino_viagem_state_v1: this.appState(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_treino_${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.toast.show('Backup baixado!');
  }

  importBackup(rawJson: string): void {
    try {
      const parsed: unknown = JSON.parse(rawJson);
      let importedSomething = false;

      if (Array.isArray(parsed)) {
        if (!parsed.every(isValidHistoryEntry)) {
          this.toast.show('Formato de histórico inválido no backup.', true);
          return;
        }
        this.history.set(parsed);
        this.saveHistory();
        importedSomething = true;
      } else if (typeof parsed === 'object' && parsed !== null) {
        const obj = parsed as Record<string, unknown>;
        if (obj['treino_historico'] !== undefined) {
          if (!Array.isArray(obj['treino_historico']) || !obj['treino_historico'].every(isValidHistoryEntry)) {
            this.toast.show('Campo treino_historico inválido no backup.', true);
            return;
          }
          this.history.set(obj['treino_historico']);
          this.saveHistory();
          importedSomething = true;
        }
        if (obj['treino_viagem_state_v1'] !== undefined) {
          if (!isValidAppState(obj['treino_viagem_state_v1'])) {
            this.toast.show('Estado salvo inválido no backup.', true);
            return;
          }
          this.appState.set(obj['treino_viagem_state_v1']);
          this.saveState();
          importedSomething = true;
        }
      }

      if (!importedSomething) {
        this.toast.show('Nenhum dado válido encontrado no arquivo.', true);
        return;
      }
      this.toast.show('Backup importado com sucesso!');
    } catch {
      this.toast.show('Arquivo de backup inválido.', true);
    }
  }

  private loadState(): AppState {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return EMPTY_STATE;
      const parsed: unknown = JSON.parse(raw);
      return isValidAppState(parsed) ? parsed : EMPTY_STATE;
    } catch {
      return EMPTY_STATE;
    }
  }

  private saveState(): void {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(this.appState()));
    } catch (e) {
      console.error('Erro ao salvar estado:', e);
    }
  }

  private loadHistory(): HistoryEntry[] {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isValidHistoryEntry) : [];
    } catch {
      return [];
    }
  }

  private saveHistory(): void {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(this.history()));
    } catch (e) {
      console.error('Erro ao salvar histórico:', e);
    }
  }
}
