import type { SubjectDefinition } from './calculator';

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
    subtitle: 'R25 C25 Curriculum (8 Subjects · 25 Credits)',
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
      marks: { internal: null, external: null, practical: null },
    },
    {
      id: '25EC201',
      name: 'Semiconductor Physics and Devices',
      code: '25EC201',
      credits: 3,
      pattern: 'C',
      isPredefined: true,
      marks: { internal: null, external: null, practical: null },
    },
    {
      id: '25CS201',
      name: 'Data Structures',
      code: '25CS201',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      marks: { internal: null, external: null, practical: null },
    },
    {
      id: '25EC202',
      name: 'Design Thinking and Engineering Orientation',
      alias: 'DTEO',
      code: '25EC202',
      credits: 1,
      pattern: 'B',
      isPredefined: true,
      marks: { internal: null, external: null, practical: null },
    },
    {
      id: '25EC203',
      name: 'Signals and Systems',
      code: '25EC203',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      marks: { internal: null, external: null, practical: null },
    },
    {
      id: '25EC204',
      name: 'Digital Electronics',
      code: '25EC204',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      marks: { internal: null, external: null, practical: null },
    },
    {
      id: '25EC205',
      name: 'Network Theory',
      alias: 'NTTHE',
      code: '25EC205',
      credits: 4,
      pattern: 'A',
      isPredefined: true,
      marks: { internal: null, external: null, practical: null },
    },
    {
      id: 'AITLS',
      name: 'Artificial Intelligence Tools and Lab Skills',
      alias: 'AITLS',
      code: 'AITLS',
      credits: 1,
      pattern: 'B',
      isPredefined: true,
      marks: { internal: null, external: null, practical: null },
    },
  ];
}

export function createDefaultSem4Subjects(): SubjectDefinition[] {
  return [];
}
