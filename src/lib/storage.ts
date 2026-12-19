import type {
  GradingScaleConfig,
  SubjectDefinition,
  TaConfig,
} from './calculator';
import {
  createDefaultGradingScale,
  createDefaultSem3Subjects,
  createDefaultSem4Subjects,
  createDefaultTaConfig,
  type SemesterId,
} from './curriculum';

const STORAGE_KEY = 'r25_c25_gpa_calculator_v1';

export type ThemeMode = 'light' | 'dark';

export interface PersistedAppState {
  version: 1;
  activeSemester: SemesterId;
  semesters: Record<SemesterId, SubjectDefinition[]>;
  taConfig: TaConfig;
  gradingScale: GradingScaleConfig;
  theme: ThemeMode;
}

export function getInitialTheme(): ThemeMode {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return 'light';
}

export function createDefaultAppState(): PersistedAppState {
  return {
    version: 1,
    activeSemester: 'sem3',
    semesters: {
      sem3: createDefaultSem3Subjects(),
      sem4: createDefaultSem4Subjects(),
    },
    taConfig: createDefaultTaConfig(),
    gradingScale: createDefaultGradingScale(),
    theme: getInitialTheme(),
  };
}

export function loadPersistedState(): PersistedAppState {
  const fallback = createDefaultAppState();
  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    if (!parsed || parsed.version !== 1) {
      return fallback;
    }

    return {
      version: 1,
      activeSemester:
        parsed.activeSemester === 'sem4' ? 'sem4' : 'sem3',
      semesters: {
        sem3: Array.isArray(parsed.semesters?.sem3)
          ? parsed.semesters.sem3
          : fallback.semesters.sem3,
        sem4: Array.isArray(parsed.semesters?.sem4)
          ? parsed.semesters.sem4
          : fallback.semesters.sem4,
      },
      taConfig:
        parsed.taConfig &&
        typeof parsed.taConfig.maxMarks === 'number' &&
        parsed.taConfig.maxMarks > 0
          ? parsed.taConfig
          : fallback.taConfig,
      gradingScale:
        parsed.gradingScale && Array.isArray(parsed.gradingScale.rules)
          ? parsed.gradingScale
          : fallback.gradingScale,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: PersistedAppState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearPersistedState(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
