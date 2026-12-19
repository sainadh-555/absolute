import { describe, expect, it } from 'vitest';
import {
  calculateSemesterCpa,
  calculateSubjectResult,
  type SubjectDefinition,
} from './calculator';
import {
  createDefaultGradingScale,
  createDefaultSem3Subjects,
} from './curriculum';

describe('R25 C25 Centralized Calculator', () => {
  const defaultScale = createDefaultGradingScale();

  it('calculates Pattern 1 / Category A (No Practical Exam) correctly out of 40', () => {
    const ptarp: SubjectDefinition = {
      id: '25MT206',
      name: 'Probability Theory and Random Process',
      alias: 'PTARP',
      code: '25MT206',
      credits: 4,
      pattern: 'A',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: 50, external: 70, practical: 40 }, // practical ignored for Cat A
    };

    const result = calculateSubjectResult(ptarp, defaultScale);
    expect(result.isMarksComplete).toBe(true);
    expect(result.isEligibleForCpa).toBe(true);
    expect(result.practical).toBeNull();
    expect(result.combinedOriginalOutOf140).toBe(120);
    expect(result.maxScore).toBe(40);
    // (120 / 140) * 40 = 34.2857... -> 34.29
    expect(result.finalScore).toBe(34.29);
    // 34.2857 / 40 * 100 = 85.71%
    expect(result.percentage).toBe(85.71);
    expect(result.gradeLetter).toBe('A+');
    expect(result.gradePoint).toBe(9);
    expect(result.weightedGradePoints).toBe(36);
  });

  it('calculates Pattern 2 / Category B (No External Exam) correctly out of 100', () => {
    const dteo: SubjectDefinition = {
      id: '25EC202',
      name: 'Design Thinking and Engineering Orientation',
      alias: 'DTEO',
      code: '25EC202',
      credits: 1,
      pattern: 'B',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: 52, external: 80, practical: 38 }, // external ignored for Cat B
    };

    const result = calculateSubjectResult(dteo, defaultScale);
    expect(result.isMarksComplete).toBe(true);
    expect(result.external).toBeNull();
    expect(result.maxScore).toBe(100);
    expect(result.finalScore).toBe(90);
    expect(result.percentage).toBe(90);
    expect(result.gradeLetter).toBe('O');
    expect(result.gradePoint).toBe(10);
    expect(result.weightedGradePoints).toBe(10);
  });

  it('calculates Pattern 3 / Category C (External + Practical) with 80->25 and 40->15 scaling', () => {
    const ds: SubjectDefinition = {
      id: '25CS201',
      name: 'Data Structures',
      code: '25CS201',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: 50, external: 64, practical: 32 },
    };

    const result = calculateSubjectResult(ds, defaultScale);
    expect(result.isMarksComplete).toBe(true);
    expect(result.maxScore).toBe(100);
    expect(result.scaledExternalOutOf25).toBe(20); // (64/80)*25 = 20
    expect(result.scaledPracticalOutOf15).toBe(12); // (32/40)*15 = 12
    expect(result.finalScore).toBe(82); // 50 + 20 + 12
    expect(result.percentage).toBe(82);
    expect(result.gradeLetter).toBe('A+');
    expect(result.gradePoint).toBe(9);
  });

  it('computes and recalculates credit-weighted CPA across a mixture of A, B, and C subjects', () => {
    const subjects = createDefaultSem3Subjects().map((subj) => {
      switch (subj.id) {
        case '25MT206': // Cat A, 4 cr: (54+72)/140*40 = 36/40 = 90% -> O (10) => 40
          return { ...subj, marks: { internal: 54, external: 72, practical: null } };
        case '25EC201': // Cat C, 3 cr: 45 + 64/80*25(20) + 32/40*15(12) = 77% -> A (8) => 24
          return { ...subj, marks: { internal: 45, external: 64, practical: 32 } };
        case '25CS201': // Cat C, 4 cr: 52 + 64/80*25(20) + 36/40*15(13.5) = 85.5% -> A+ (9) => 36
          return { ...subj, marks: { internal: 52, external: 64, practical: 36 } };
        case '25EC202': // Cat B, 1 cr: 55 + 36 = 91% -> O (10) => 10
          return { ...subj, marks: { internal: 55, external: null, practical: 36 } };
        case '25EC203': // Cat C, 4 cr: 40 + 48/80*25(15) + 28/40*15(10.5) = 65.5% -> B+ (7) => 28
          return { ...subj, marks: { internal: 40, external: 48, practical: 28 } };
        case '25EC204': // Cat C, 4 cr: 50 + 72/80*25(22.5) + 36/40*15(13.5) = 86% -> A+ (9) => 36
          return { ...subj, marks: { internal: 50, external: 72, practical: 36 } };
        case '25EC205': // Cat A, 4 cr: (42+56)/140*40 = 28/40 = 70% -> A (8) => 32
          return { ...subj, marks: { internal: 42, external: 56, practical: null } };
        case 'AITLS': // Cat B, credits null (unconfirmed!), even with marks entered -> excluded from CPA
          return { ...subj, marks: { internal: 50, external: null, practical: 35 } };
        default:
          return subj;
      }
    });

    const summary = calculateSemesterCpa(subjects, defaultScale);
    expect(summary.completedSubjectsCount).toBe(7);
    expect(summary.completedCredits).toBe(24);
    expect(summary.unconfirmedCreditSubjects.map((s) => s.id)).toEqual(['AITLS']);
    expect(summary.totalWeightedGradePoints).toBe(206);
    expect(summary.cpa).toBe(8.58);
    expect(summary.creditWeightedPercentage).toBe(79.58);

    // Recalculate after changing marks on Network Theory (NTTHE: 25EC205) to 90%+ (O = 10)
    const updatedSubjects = subjects.map((subj) =>
      subj.id === '25EC205'
        ? { ...subj, marks: { internal: 56, external: 70, practical: null } } // 126/140 = 90% -> O (10)
        : subj
    );
    const updatedSummary = calculateSemesterCpa(updatedSubjects, defaultScale);
    // Weighted grade points increase by (10 - 8) * 4 = 8 => 214 / 24 = 8.92
    expect(updatedSummary.totalWeightedGradePoints).toBe(214);
    expect(updatedSummary.cpa).toBe(8.92);
  });

  it('does not silently treat missing marks as zero, while accepting explicit 0', () => {
    const missingExt: SubjectDefinition = {
      id: 's1',
      name: 'Test Missing',
      code: 'T1',
      credits: 4,
      pattern: 'A',
      isPredefined: false,
      creditsConfirmedInPdf: true,
      marks: { internal: 50, external: null, practical: null },
    };

    const resMissing = calculateSubjectResult(missingExt, defaultScale);
    expect(resMissing.isMarksComplete).toBe(false);
    expect(resMissing.finalScore).toBeNull();
    expect(resMissing.missingFields).toContain('external');

    const zeroExt: SubjectDefinition = {
      ...missingExt,
      marks: { internal: 50, external: 0, practical: null },
    };
    const resZero = calculateSubjectResult(zeroExt, defaultScale);
    expect(resZero.isMarksComplete).toBe(true);
    expect(resZero.combinedOriginalOutOf140).toBe(50);
    expect(resZero.finalScore).toBe(14.29);
  });

  it('rejects negative and out-of-range inputs', () => {
    const invalidSubj: SubjectDefinition = {
      id: 's2',
      name: 'Invalid Marks',
      code: 'T2',
      credits: 3,
      pattern: 'C',
      isPredefined: false,
      creditsConfirmedInPdf: true,
      marks: { internal: -1, external: 85, practical: 45 },
    };

    const res = calculateSubjectResult(invalidSubj, defaultScale);
    expect(res.isValid).toBe(false);
    expect(res.isMarksComplete).toBe(false);
    expect(res.errors.internal).toBeDefined();
    expect(res.errors.external).toBeDefined();
    expect(res.errors.practical).toBeDefined();
    expect(res.finalScore).toBeNull();
  });
});
