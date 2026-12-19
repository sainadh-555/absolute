import type {
  GradingScaleConfig,
  SubjectDefinition,
  TaConfig,
} from './calculator';

export type SemesterId = 'sem3' | 'sem4';

export interface SemesterMeta {
  id: SemesterId;
  label: string;
  subtitle: string;
}

export const SEMESTERS: SemesterMeta[] = [
  {
    id: 'sem3',
    label: 'II Year — Sem 1 (III Sem)',
    subtitle: 'R25 C25 Curriculum (PDF Reference + AITLS)',
  },
  {
    id: 'sem4',
    label: 'II Year — Sem 2 (IV Sem)',
    subtitle: 'Custom / Upcoming Semester Workspace',
  },
];

export function createDefaultSem3Subjects(): SubjectDefinition[] {
  return [
    {
      id: '25MT206',
      name: 'Probability Theory and Random Process',
      alias: 'PTARP',
      code: '25MT206',
      credits: 4,
      pattern: 'A',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: null, external: null, practical: null, ta: null },
    },
    {
      id: '25EC201',
      name: 'Semiconductor Physics and Devices',
      code: '25EC201',
      credits: 3,
      pattern: 'C',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: null, external: null, practical: null, ta: null },
    },
    {
      id: '25CS201',
      name: 'Data Structures',
      code: '25CS201',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: null, external: null, practical: null, ta: null },
    },
    {
      id: '25EC202',
      name: 'Design Thinking and Engineering Orientation',
      alias: 'DTEO',
      code: '25EC202',
      credits: 1,
      pattern: 'B',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: null, external: null, practical: null, ta: null },
    },
    {
      id: '25EC203',
      name: 'Signals and Systems',
      code: '25EC203',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: null, external: null, practical: null, ta: null },
    },
    {
      id: '25EC204',
      name: 'Digital Electronics',
      code: '25EC204',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: null, external: null, practical: null, ta: null },
    },
    {
      id: '25EC205',
      name: 'Network Theory',
      alias: 'NTTHE',
      code: '25EC205',
      credits: 4,
      pattern: 'A',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: null, external: null, practical: null, ta: null },
    },
    {
      id: 'AITLS',
      name: 'Artificial Intelligence Tools and Lab Skills',
      alias: 'AITLS',
      code: 'UNCONFIRMED',
      credits: null,
      pattern: 'B',
      isPredefined: true,
      creditsConfirmedInPdf: false,
      marks: { internal: null, external: null, practical: null, ta: null },
    },
  ];
}

export function createDefaultSem4Subjects(): SubjectDefinition[] {
  return [];
}

export function createDefaultTaConfig(): TaConfig {
  return {
    maxMarks: 10,
    method: 'separate',
  };
}

export function createDefaultGradingScale(): GradingScaleConfig {
  return {
    isOfficialConfigured: false,
    scaleName: 'Example 10-Point Scale (Unconfirmed)',
    rules: [
      {
        id: 'grade-o',
        letter: 'O',
        label: 'Outstanding',
        minPercent: 90,
        maxPercent: 100,
        gradePoint: 10,
      },
      {
        id: 'grade-aplus',
        letter: 'A+',
        label: 'Excellent',
        minPercent: 80,
        maxPercent: 89.99,
        gradePoint: 9,
      },
      {
        id: 'grade-a',
        letter: 'A',
        label: 'Very Good',
        minPercent: 70,
        maxPercent: 79.99,
        gradePoint: 8,
      },
      {
        id: 'grade-bplus',
        letter: 'B+',
        label: 'Good',
        minPercent: 60,
        maxPercent: 69.99,
        gradePoint: 7,
      },
      {
        id: 'grade-b',
        letter: 'B',
        label: 'Average',
        minPercent: 50,
        maxPercent: 59.99,
        gradePoint: 6,
      },
      {
        id: 'grade-c',
        letter: 'C',
        label: 'Pass',
        minPercent: 40,
        maxPercent: 49.99,
        gradePoint: 5,
      },
      {
        id: 'grade-f',
        letter: 'F',
        label: 'Fail',
        minPercent: 0,
        maxPercent: 39.99,
        gradePoint: 0,
      },
    ],
  };
}
