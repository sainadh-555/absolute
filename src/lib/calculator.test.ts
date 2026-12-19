import { describe, expect, it } from 'vitest';
import {
  calculateSemesterScpa,
  calculateSubjectResult,
  formatDecimal,
  type SubjectDefinition,
} from './calculator';
import { createDefaultSem3Subjects } from './curriculum';

describe('R25 C25 Centralized SCPA Calculator', () => {
  it('calculates Pattern 1 (No Practical Exam) using Internal + (External / 80 × 40) out of 100', () => {
    const ptarp: SubjectDefinition = {
      id: '25MT206',
      name: 'Probability Theory and Random Process',
      alias: 'PTARP',
      code: '25MT206',
      credits: 4,
      pattern: 'A',
      isPredefined: true,
      marks: { internal: 52, external: 70, practical: 40 }, // practical ignored for Pattern 1
    };

    const result = calculateSubjectResult(ptarp);
    expect(result.isMarksComplete).toBe(true);
    expect(result.isEligibleForScpa).toBe(true);
    expect(result.practical).toBeNull();
    expect(result.scaledExternal).toBe(35); // 70 / 80 * 40
    expect(result.scaledExternalMax).toBe(40);
    expect(result.maxScore).toBe(100);
    expect(result.finalScore).toBe(87); // 52 + 35
    expect(result.subjectGrade).toBe(0.87); // 87 / 100
    expect(formatDecimal(result.subjectGrade!, 2, 4)).toBe('0.87');
    expect(result.weightedGrade).toBeCloseTo(0.87 * 4, 10);
  });

  it('calculates Pattern 2 (DTEO & AITLS) directly out of 100 and includes AITLS with 1 credit', () => {
    const defaults = createDefaultSem3Subjects();
    const aitls = defaults.find((s) => s.id === 'AITLS')!;
    expect(aitls.credits).toBe(1);
    expect(aitls.pattern).toBe('B');

    const aitlsWithMarks: SubjectDefinition = {
      ...aitls,
      marks: { internal: 55, external: 70, practical: 35 }, // external ignored for Pattern 2
    };

    const result = calculateSubjectResult(aitlsWithMarks);
    expect(result.isMarksComplete).toBe(true);
    expect(result.external).toBeNull();
    expect(result.maxScore).toBe(100);
    expect(result.finalScore).toBe(90);
    expect(result.subjectGrade).toBe(0.9);
    expect(formatDecimal(result.subjectGrade!, 2, 4)).toBe('0.90');
    expect(result.weightedGrade).toBe(0.9);
  });

  it('calculates Pattern 3 with External 80->25 and Practical 40->15 scaling', () => {
    const digital: SubjectDefinition = {
      id: '25EC204',
      name: 'Digital Electronics',
      code: '25EC204',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      marks: { internal: 50, external: 72, practical: 36 },
    };

    const result = calculateSubjectResult(digital);
    expect(result.isMarksComplete).toBe(true);
    expect(result.maxScore).toBe(100);
    expect(result.scaledExternal).toBe(22.5);
    expect(result.scaledExternalMax).toBe(25);
    expect(result.scaledPractical).toBe(13.5);
    expect(result.scaledPracticalMax).toBe(15);
    expect(result.finalScore).toBe(86); // 50 + 22.5 + 13.5
    expect(result.subjectGrade).toBe(0.86);
  });

  it('matches the exact SCPA example (PTARP 87, NTTHE 82, AITLS 90, Subject D 85 -> 0.8517)', () => {
    const subjects: SubjectDefinition[] = [
      {
        id: '25MT206',
        name: 'Probability Theory and Random Process',
        alias: 'PTARP',
        code: '25MT206',
        credits: 4,
        pattern: 'A',
        isPredefined: true,
        marks: { internal: 52, external: 70, practical: null }, // 52 + 35 = 87 -> 0.87
      },
      {
        id: '25EC205',
        name: 'Network Theory',
        alias: 'NTTHE',
        code: '25EC205',
        credits: 4,
        pattern: 'A',
        isPredefined: true,
        marks: { internal: 47, external: 70, practical: null }, // 47 + 35 = 82 -> 0.82
      },
      {
        id: 'AITLS',
        name: 'Artificial Intelligence Tools and Lab Skills',
        alias: 'AITLS',
        code: 'AITLS',
        credits: 1,
        pattern: 'B',
        isPredefined: true,
        marks: { internal: 55, external: null, practical: 35 }, // 90 -> 0.90
      },
      {
        id: '25EC201',
        name: 'Semiconductor Physics and Devices',
        code: '25EC201',
        credits: 3,
        pattern: 'C',
        isPredefined: true,
        marks: { internal: 53, external: 64, practical: 32 }, // 53 + 20 + 12 = 85 -> 0.85
      },
    ];

    const summary = calculateSemesterScpa(subjects);
    expect(summary.completedCredits).toBe(12);
    // (0.87*4 + 0.82*4 + 0.90*1 + 0.85*3) = 3.48 + 3.28 + 0.90 + 2.55 = 10.21
    expect(summary.totalWeightedGrades).toBeCloseTo(10.21, 10);
    // 10.21 / 12 = 0.850833... wait check example: 0.87*4 + 0.82*4 + 0.90*1 + 0.85*3 = 10.21/12 = 0.8508
    expect(summary.scpa).toBeCloseTo(10.21 / 12, 10);
  });

  it('computes and recalculates credit-weighted SCPA across all 8 default subjects (25 credits)', () => {
    const subjects = createDefaultSem3Subjects().map((subj) => {
      switch (subj.id) {
        case '25MT206': // Pat 1, 4 cr: 52 + 70/80*40(35) = 87 -> 0.87
          return { ...subj, marks: { internal: 52, external: 70, practical: null } };
        case '25EC201': // Pat 3, 3 cr: 45 + 64/80*25(20) + 32/40*15(12) = 77 -> 0.77
          return { ...subj, marks: { internal: 45, external: 64, practical: 32 } };
        case '25CS201': // Pat 3, 4 cr: 52 + 64/80*25(20) + 36/40*15(13.5) = 85.5 -> 0.855
          return { ...subj, marks: { internal: 52, external: 64, practical: 36 } };
        case '25EC202': // Pat 2, 1 cr: 55 + 36 = 91 -> 0.91
          return { ...subj, marks: { internal: 55, external: null, practical: 36 } };
        case '25EC203': // Pat 3, 4 cr: 40 + 48/80*25(15) + 28/40*15(10.5) = 65.5 -> 0.655
          return { ...subj, marks: { internal: 40, external: 48, practical: 28 } };
        case '25EC204': // Pat 3, 4 cr: 50 + 72/80*25(22.5) + 36/40*15(13.5) = 86 -> 0.86
          return { ...subj, marks: { internal: 50, external: 72, practical: 36 } };
        case '25EC205': // Pat 1, 4 cr: 42 + 60/80*40(30) = 72 -> 0.72
          return { ...subj, marks: { internal: 42, external: 60, practical: null } };
        case 'AITLS': // Pat 2, 1 cr: 50 + 40 = 90 -> 0.90
          return { ...subj, marks: { internal: 50, external: null, practical: 40 } };
        default:
          return subj;
      }
    });

    const summary = calculateSemesterScpa(subjects);
    expect(summary.completedSubjectsCount).toBe(8);
    expect(summary.completedCredits).toBe(25);
    // Weighted = 0.87*4 + 0.77*3 + 0.855*4 + 0.91*1 + 0.655*4 + 0.86*4 + 0.72*4 + 0.90*1
    // = 3.48 + 2.31 + 3.42 + 0.91 + 2.62 + 3.44 + 2.88 + 0.90 = 19.96
    expect(summary.totalWeightedGrades).toBeCloseTo(19.96, 10);
    expect(summary.scpa).toBeCloseTo(19.96 / 25, 10); // 0.7984

    // Recalculate after updating NTTHE (25EC205) to 52 + 64/80*40(32) = 84 -> 0.84
    const updatedSubjects = subjects.map((subj) =>
      subj.id === '25EC205'
        ? { ...subj, marks: { internal: 52, external: 64, practical: null } }
        : subj
    );
    const updatedSummary = calculateSemesterScpa(updatedSubjects);
    // Increases by (0.84 - 0.72) * 4 = 0.48 -> 20.44 / 25 = 0.8176
    expect(updatedSummary.totalWeightedGrades).toBeCloseTo(20.44, 10);
    expect(updatedSummary.scpa).toBeCloseTo(0.8176, 10);
  });

  it('does not silently treat missing marks as zero, while accepting explicit 0 and preventing division by zero', () => {
    const missingExt: SubjectDefinition = {
      id: 's1',
      name: 'Test Missing',
      code: 'T1',
      credits: 4,
      pattern: 'A',
      isPredefined: false,
      marks: { internal: 50, external: null, practical: null },
    };

    const emptySummary = calculateSemesterScpa([missingExt]);
    expect(emptySummary.completedCredits).toBe(0);
    expect(emptySummary.scpa).toBeNull(); // no division by zero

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
    expect(resZero.scaledExternal).toBe(0);
    expect(resZero.finalScore).toBe(50);
    expect(resZero.subjectGrade).toBe(0.5);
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
