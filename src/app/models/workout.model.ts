export type SplitKey = 'A' | 'B' | 'C';
export type TabKey = SplitKey | 'H';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  isometry: string;
  rest: string;
  restSeconds: number;
  alt: string;
  videoUrl: string;
}

export interface WorkoutSplit {
  shortName: string;
  navLabel: string;
  title: string;
  badgeClass: string;
  dotClass: string;
  exercises: Exercise[];
}

export interface AppState {
  checks: Record<string, boolean>;
  weights: Record<string, string>;
  notes: Record<string, string>;
}

export interface HistoryEntry {
  id: string;
  date: string;
  split: SplitKey;
  splitName: string;
  completedAt: string;
}

export interface WorkoutStats {
  totalDays: number;
  thisWeek: number;
  streak: number;
  counts: Record<SplitKey, number>;
}

export interface BackupPayload {
  exportedAt?: string;
  treino_historico?: HistoryEntry[];
  treino_viagem_state_v1?: AppState;
}

export interface ConfirmModalConfig {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
}
