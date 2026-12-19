import { describe, expect, it } from 'vitest';
import {
  calculateSemesterScpa,
  calculateSubjectResult,
  formatDecimal,
  type SubjectDefinition,
} from './calculator';
import { createDefaultSem3Subjects } from './curriculum';

describe('R25 C25 Centralized SCPA Calculator', () => {
  it('calculates Pattern 1 / Category A (No Practical Exam) with exact decimal precision', () => {
    const ptarp: SubjectDefinition = {
      id: '25MT206',
      name: 'Probability Theory and Random Process',
      alias: 'PTARP',
      code: '25MT206',
      credits: 4,
      pattern: 'A',
      isPredefined: true,
      marks: { internal: 50, external: 70, practical: 40 }, // practical ignored for Cat A
    };

    const result = calculateSubjectResult(ptarp);
    expect(result.isMarksComplete).toBe(true);
    expect(result.isEligibleForScpa).toBe(true);
    expect(result.practical).toBeNull();
    expect(result.combinedOriginalOutOf140).toBe(120);
    expect(result.maxScore).toBe(40);
    // Unrounded intermediate precision: (120 / 140) * 40
    expect(result.finalScore).toBeCloseTo((120 / 140) * 40, 10);
    expect(result.subjectGrade).toBeCloseTo(120 / 140, 10);
    expect(formatDecimal(result.subjectGrade!, 2, 4)).toBe('0.8571');
    expect(result.weightedGrade).toBeCloseTo((120 / 140) * 4, 10);
  });

  it('calculates Pattern 2 / Category B (DTEO & AITLS) directly out of 100', () => {
    const defaults = createDefaultSem3Subjects();
    const aitls = defaults.find((s) => s.id === 'AITLS')!;
    expect(aitls.credits).toBe(1);
    expect(aitls.pattern).toBe('B');

    const aitlsWithMarks: SubjectDefinition = {
      ...aitls,
      marks: { internal: 48, external: 70, practical: 32 }, // external ignored for Cat B
    };

    const result = calculateSubjectResult(aitlsWithMarks);
    expect(result.isMarksComplete).toBe(true);
    expect(result.external).toBeNull();
    expect(result.maxScore).toBe(100);
    expect(result.finalScore).toBe(80);
    expect(result.subjectGrade).toBe(0.8);
    expect(formatDecimal(result.subjectGrade!, 2, 4)).toBe('0.80');
    expect(result.weightedGrade).toBe(0.8);
  });

  it('calculates Pattern 3 / Category C with 80->25 and 40->15 scaling', () => {
    const ds: SubjectDefinition = {
      id: '25CS201',
      name: 'Data Structures',
      code: '25CS201',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      marks: { internal: 50, external: 64, practical: 32 },
    };

    const result = calculateSubjectResult(ds);
    expect(result.isMarksComplete).toBe(true);
    expect(result.maxScore).toBe(100);
    expect(result.scaledExternalOutOf25).toBe(20);
    expect(result.scaledPracticalOutOf15).toBe(12);
    expect(result.finalScore).toBe(82);
    expect(result.subjectGrade).toBe(0.82);
  });

  it('matches the exact SCPA decimal precision example (0.8625)', () => {
    const subjects: SubjectDefinition[] = [
      {
        id: 'subj-a',
        name: 'Subject A',
        code: 'SUBA',
        credits: 4,
        pattern: 'B',
        isPredefined: false,
        marks: { internal: 50, external: null, practical: 35 }, // 85 -> 0.85
      },
      {
        id: 'subj-b',
        name: 'Subject B',
        code: 'SUBB',
        credits: 3,
        pattern: 'B',
        isPredefined: false,
        marks: { internal: 54, external: null, practical: 36 }, // 90 -> 0.90
      },
      {
        id: 'AITLS',
        name: 'Artificial Intelligence Tools and Lab Skills',
        alias: 'AITLS',
        code: 'AITLS',
        credits: 1,
        pattern: 'B',
        isPredefined: true,
        marks: { internal: 48, external: null, practical: 32 }, // 80 -> 0.80
      },
    ];

    const summary = calculateSemesterScpa(subjects);
    expect(summary.completedCredits).toBe(8);
    expect(summary.totalWeightedGrades).toBeCloseTo(6.9, 10);
    // (0.85*4 + 0.90*3 + 0.80*1) / 8 = 6.90 / 8 = 0.8625
    expect(summary.scpa).toBeCloseTo(0.8625, 10);
    expect(formatDecimal(summary.scpa!, 2, 4)).toBe('0.8625');
  });

  it('computes and recalculates credit-weighted SCPA across all 8 default subjects (25 credits)', () => {
    const subjects = createDefaultSem3Subjects().map((subj) => {
      switch (subj.id) {
        case '25MT206': // Cat A, 4 cr: (54+72)/140 = 0.90
          return { ...subj, marks: { internal: 54, external: 72, practical: null } };
        case '25EC201': // Cat C, 3 cr: 45 + 20 + 12 = 77 -> 0.77
          return { ...subj, marks: { internal: 45, external: 64, practical: 32 } };
        case '25CS201': // Cat C, 4 cr: 52 + 20 + 13.5 = 85.5 -> 0.855
          return { ...subj, marks: { internal: 52, external: 64, practical: 36 } };
        case '25EC202': // Cat B, 1 cr: 55 + 36 = 91 -> 0.91
          return { ...subj, marks: { internal: 55, external: null, practical: 36 } };
        case '25EC203': // Cat C, 4 cr: 40 + 15 + 10.5 = 65.5 -> 0.655
          return { ...subj, marks: { internal: 40, external: 48, practical: 28 } };
        case '25EC204': // Cat C, 4 cr: 50 + 22.5 + 13.5 = 86 -> 0.86
          return { ...subj, marks: { internal: 50, external: 72, practical: 36 } };
        case '25EC205': // Cat A, 4 cr: (42+56)/140 = 0.70
          return { ...subj, marks: { internal: 42, external: 56, practical: null } };
        case 'AITLS': // Cat B, 1 cr: 48 + 32 = 80 -> 0.80
          return { ...subj, marks: { internal: 48, external: null, practical: 32 } };
        default:
          return subj;
      }
    });

    const summary = calculateSemesterScpa(subjects);
    expect(summary.completedSubjectsCount).toBe(8);
    expect(summary.completedCredits).toBe(25);
    // Weighted = 0.90*4 + 0.77*3 + 0.855*4 + 0.91*1 + 0.655*4 + 0.86*4 + 0.70*4 + 0.80*1
    // = 3.60 + 2.31 + 3.42 + 0.91 + 2.62 + 3.44 + 2.80 + 0.80 = 19.90
    expect(summary.totalWeightedGrades).toBeCloseTo(19.9, 10);
    // 19.90 / 25 = 0.796
    expect(summary.scpa).toBeCloseTo(0.796, 10);

    // Recalculate after improving NTTHE (25EC205) to 90% (126/140)
    const updatedSubjects = subjects.map((subj) =>
      subj.id === '25EC205'
        ? { ...subj, marks: { internal: 56, external: 70, practical: null } }
        : subj
    );
    const updatedSummary = calculateSemesterScpa(updatedSubjects);
    // Increases by (0.90 - 0.70) * 4 = 0.80 -> 20.70 / 25 = 0.828
    expect(updatedSummary.totalWeightedGrades).toBeCloseTo(20.7, 10);
    expect(updatedSummary.scpa).toBeCloseTo(0.828, 10);
  });

  it('does not silently treat missing marks as zero, while accepting explicit 0', () => {
    const missingExt: SubjectDefinition = {
      id: 's1',
      name: 'Test Missing',
      code: 'T1',
      credits: 4,
      pattern: 'A',
      isPredefined: false,
      marks: { internal: 50, external: null, practical: null },
    };

    const resMissing = calculateSubjectResult(missingExt);
    expect(resMissing.isMarksComplete).toBe(false);
    expect(resMissing.finalScore).toBeNull();
    expect(resMissing.subjectGrade).toBeNull();
    expect(resMissing.missingFields).toContain('external');

    const zeroExt: SubjectDefinition = {
      ...missingExt,
      marks: { internal: 50, external: 0, practical: null },
    };
    const resZero = calculateSubjectResult(zeroExt);
    expect(resZero.isMarksComplete).toBe(true);
    expect(resZero.combinedOriginalOutOf140).toBe(50);
    expect(resZero.subjectGrade).toBeCloseTo(50 / 140, 10);
  });

  it('rejects negative and out-of-range inputs', () => {
    const invalidSubj: SubjectDefinition = {
      id: 's2',
      name: 'Invalid Marks',
      code: 'T2',
      credits: 3,
      pattern: 'C',
      isPredefined: false,
      marks: { internal: -1, external: 85, practical: 45 },
    };

    const res = calculateSubjectResult(invalidSubj);
    expect(res.isValid).toBe(false);
    expect(res.isMarksComplete).toBe(false);
    expect(res.errors.internal).toBeDefined();
    expect(res.errors.external).toBeDefined();
    expect(res.errors.practical).toBeDefined();
    expect(res.finalScore).toBeNull();
    expect(res.subjectGrade).toBeNull();
  });
});
