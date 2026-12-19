import { describe, expect, it } from 'vitest';
import { loadPersistedState } from './storage';

describe('Persisted State Backward Compatibility', () => {
  it('loads legacy saved data containing TA fields without errors and strips TA', () => {
    const legacyPayload = {
      version: 1,
      activeSemester: 'sem3',
      taConfig: { maxMarks: 10, method: 'separate' },
      semesters: {
        sem3: [
          {
            id: '25MT206',
            name: 'Probability Theory and Random Process',
            alias: 'PTARP',
            code: '25MT206',
            credits: 4,
            pattern: 'A',
            isPredefined: true,
            creditsConfirmedInPdf: true,
            marks: { internal: 54, external: 72, practical: null, ta: 9 },
          },
        ],
        sem4: [],
      },
      theme: 'light',
    };

    const mockStorage: Record<string, string> = {
      r25_c25_gpa_calculator_v1: JSON.stringify(legacyPayload),
    };

    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: {
          getItem: (k: string) => mockStorage[k] ?? null,
          setItem: (k: string, v: string) => {
            mockStorage[k] = v;
          },
          removeItem: (k: string) => {
            delete mockStorage[k];
          },
        },
      },
      configurable: true,
    });

    const loaded = loadPersistedState();
    expect(loaded.semesters.sem3).toHaveLength(1);
    expect(loaded.semesters.sem3[0].marks).toEqual({
      internal: 54,
      external: 72,
      practical: null,
    });
    expect('ta' in loaded.semesters.sem3[0].marks).toBe(false);
    expect('taConfig' in loaded).toBe(false);
  });
});
