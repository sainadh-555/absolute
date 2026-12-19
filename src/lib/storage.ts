import type { SubjectDefinition } from './calculator';
import {
  createDefaultSem3Subjects,
  createDefaultSem4Subjects,
  type SemesterId,
} from './curriculum';

const STORAGE_KEY = 'r25_c25_gpa_calculator_v1';

export type ThemeMode = 'light' | 'dark';

export interface PersistedAppState {
  version: 1;
  activeSemester: SemesterId;
  semesters: Record<SemesterId, SubjectDefinition[]>;
  theme: ThemeMode;
}

function normalizeMark(val: unknown): number | null {
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function sanitizeSubjects(
  rawSubjects: unknown,
  fallback: SubjectDefinition[]
): SubjectDefinition[] {
  if (!Array.isArray(rawSubjects)) {
    return fallback;
  }

  return rawSubjects
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === 'object')
    )
    .map((item) => {
      const rawMarks =
        item.marks && typeof item.marks === 'object'
          ? (item.marks as Record<string, unknown>)
          : {};
      const id = typeof item.id === 'string' ? item.id : `subj-${Date.now()}`;
      const rawCode = typeof item.code === 'string' ? item.code : '';
      const rawCredits =
        typeof item.credits === 'number' && Number.isFinite(item.credits)
          ? item.credits
          : null;

      // Migrate legacy unconfirmed AITLS defaults cleanly to confirmed 1 credit
      const isLegacyAitls = id === 'AITLS';
      const credits =
        isLegacyAitls && rawCredits === null ? 1 : rawCredits;
      const code =
        isLegacyAitls && rawCode === 'UNCONFIRMED' ? 'AITLS' : rawCode;

      return {
        id,
        name: typeof item.name === 'string' ? item.name : 'Untitled Subject',
        alias: typeof item.alias === 'string' ? item.alias : undefined,
        code,
        credits,
        pattern:
          item.pattern === 'A' || item.pattern === 'B' || item.pattern === 'C'
            ? item.pattern
            : 'C',
        isPredefined: Boolean(item.isPredefined),
        marks: {
          internal: normalizeMark(rawMarks.internal),
          external: normalizeMark(rawMarks.external),
          practical: normalizeMark(rawMarks.practical),
        },
      };
    });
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

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || parsed.version !== 1) {
      return fallback;
    }

    const rawSemesters =
      parsed.semesters && typeof parsed.semesters === 'object'
        ? (parsed.semesters as Record<string, unknown>)
        : {};

    return {
      version: 1,
      activeSemester: parsed.activeSemester === 'sem4' ? 'sem4' : 'sem3',
      semesters: {
        sem3: sanitizeSubjects(rawSemesters.sem3, fallback.semesters.sem3),
        sem4: sanitizeSubjects(rawSemesters.sem4, fallback.semesters.sem4),
      },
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
