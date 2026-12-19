import { describe, expect, it } from 'vitest';
import {
  calculateSemesterCpa,
  calculateSubjectResult,
  type SubjectDefinition,
  type TaConfig,
} from './calculator';
import {
  createDefaultGradingScale,
  createDefaultSem3Subjects,
  createDefaultTaConfig,
} from './curriculum';

describe('R25 C25 Centralized Calculator', () => {
  const defaultScale = createDefaultGradingScale();
  const defaultTa = createDefaultTaConfig();

  it('calculates Category A (No Practical Exam) correctly out of 40', () => {
    const ptarp: SubjectDefinition = {
      id: '25MT206',
      name: 'Probability Theory and Random Process',
      alias: 'PTARP',
      code: '25MT206',
      credits: 4,
      pattern: 'A',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: 50, external: 70, practical: 40, ta: null }, // practical ignored for Cat A
    };

    const result = calculateSubjectResult(ptarp, defaultTa, defaultScale);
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

  it('calculates Category B (No External Exam) correctly out of 100', () => {
    const dteo: SubjectDefinition = {
      id: '25EC202',
      name: 'Design Thinking and Engineering Orientation',
      alias: 'DTEO',
      code: '25EC202',
      credits: 1,
      pattern: 'B',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: 52, external: 80, practical: 38, ta: null }, // external ignored for Cat B
    };

    const result = calculateSubjectResult(dteo, defaultTa, defaultScale);
    expect(result.isMarksComplete).toBe(true);
    expect(result.external).toBeNull();
    expect(result.maxScore).toBe(100);
    expect(result.finalScore).toBe(90);
    expect(result.percentage).toBe(90);
    expect(result.gradeLetter).toBe('O');
    expect(result.gradePoint).toBe(10);
    expect(result.weightedGradePoints).toBe(10);
  });

  it('calculates Category C (External + Practical) with 80->25 and 40->15 scaling', () => {
    const ds: SubjectDefinition = {
      id: '25CS201',
      name: 'Data Structures',
      code: '25CS201',
      credits: 4,
      pattern: 'C',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: 50, external: 64, practical: 32, ta: null },
    };

    const result = calculateSubjectResult(ds, defaultTa, defaultScale);
    expect(result.isMarksComplete).toBe(true);
    expect(result.maxScore).toBe(100);
    expect(result.scaledExternalOutOf25).toBe(20); // (64/80)*25 = 20
    expect(result.scaledPracticalOutOf15).toBe(12); // (32/40)*15 = 12
    expect(result.finalScore).toBe(82); // 50 + 20 + 12
    expect(result.percentage).toBe(82);
    expect(result.gradeLetter).toBe('A+');
    expect(result.gradePoint).toBe(9);
  });

  it('handles TA methods without exceeding maximum subject score', () => {
    const baseSubject: SubjectDefinition = {
      id: '25EC201',
      name: 'Semiconductor Physics and Devices',
      code: '25EC201',
      credits: 3,
      pattern: 'C',
      isPredefined: true,
      creditsConfirmedInPdf: true,
      marks: { internal: 55, external: 64, practical: 32, ta: 9 },
    };
    // Base score = 55 + 20 + 12 = 87

    // 1. Separate (default): baseScore unchanged
    const separateRes = calculateSubjectResult(
      baseSubject,
      { maxMarks: 10, method: 'separate' },
      defaultScale
    );
    expect(separateRes.finalScore).toBe(87);
    expect(separateRes.taContributionToScore).toBe(0);
    expect(separateRes.taPercentage).toBe(90);

    // 2. Capped additive: 87 + 9 = 96 <= 100
    const additiveRes = calculateSubjectResult(
      baseSubject,
      { maxMarks: 10, method: 'capped_additive' },
      defaultScale
    );
    expect(additiveRes.finalScore).toBe(96);
    expect(additiveRes.taContributionToScore).toBe(9);
    expect(additiveRes.gradeLetter).toBe('O');

    // Capped at maxScore when base + ta > 100
    const overflowSubject: SubjectDefinition = {
      ...baseSubject,
      marks: { internal: 58, external: 80, practical: 40, ta: 10 }, // base = 58+25+15 = 98
    };
    const cappedRes = calculateSubjectResult(
      overflowSubject,
      { maxMarks: 10, method: 'capped_additive' },
      defaultScale
    );
    expect(cappedRes.finalScore).toBe(100);
    expect(cappedRes.taContributionToScore).toBe(2);

    // 3. Normalized blend: (87 + 9) / (100 + 10) * 100 = 87.27
    const blendTa: TaConfig = { maxMarks: 10, method: 'normalized_blend' };
    const blendRes = calculateSubjectResult(baseSubject, blendTa, defaultScale);
    expect(blendRes.finalScore).toBe(87.27);
    expect(blendRes.taContributionToScore).toBe(0.27);
  });

  it('computes credit-weighted CPA across a mixture of A, B, and C subjects', () => {
    const subjects = createDefaultSem3Subjects().map((subj) => {
      switch (subj.id) {
        case '25MT206': // Cat A, 4 cr: (54+72)/140*40 = 36/40 = 90% -> O (10) => 40
          return { ...subj, marks: { internal: 54, external: 72, practical: null, ta: null } };
        case '25EC201': // Cat C, 3 cr: 45 + 64/80*25(20) + 32/40*15(12) = 77% -> A (8) => 24
          return { ...subj, marks: { internal: 45, external: 64, practical: 32, ta: null } };
        case '25CS201': // Cat C, 4 cr: 52 + 64/80*25(20) + 36/40*15(13.5) = 85.5% -> A+ (9) => 36
          return { ...subj, marks: { internal: 52, external: 64, practical: 36, ta: null } };
        case '25EC202': // Cat B, 1 cr: 55 + 36 = 91% -> O (10) => 10
          return { ...subj, marks: { internal: 55, external: null, practical: 36, ta: null } };
        case '25EC203': // Cat C, 4 cr: 40 + 48/80*25(15) + 28/40*15(10.5) = 65.5% -> B+ (7) => 28
          return { ...subj, marks: { internal: 40, external: 48, practical: 28, ta: null } };
        case '25EC204': // Cat C, 4 cr: 50 + 72/80*25(22.5) + 36/40*15(13.5) = 86% -> A+ (9) => 36
          return { ...subj, marks: { internal: 50, external: 72, practical: 36, ta: null } };
        case '25EC205': // Cat A, 4 cr: (42+56)/140*40 = 28/40 = 70% -> A (8) => 32
          return { ...subj, marks: { internal: 42, external: 56, practical: null, ta: null } };
        case 'AITLS': // Cat B, credits null (unconfirmed!), even with marks entered -> excluded from CPA
          return { ...subj, marks: { internal: 50, external: null, practical: 35, ta: null } };
        default:
          return subj;
      }
    });

    const summary = calculateSemesterCpa(subjects, defaultTa, defaultScale);
    // Total confirmed credits across 7 PDF subjects = 4+3+4+1+4+4+4 = 24
    expect(summary.completedSubjectsCount).toBe(7);
    expect(summary.completedCredits).toBe(24);
    expect(summary.unconfirmedCreditSubjects.map((s) => s.id)).toEqual(['AITLS']);
    // Weighted grade points = 40 + 24 + 36 + 10 + 28 + 36 + 32 = 206
    expect(summary.totalWeightedGradePoints).toBe(206);
    // CPA = 206 / 24 = 8.5833 -> 8.58
    expect(summary.cpa).toBe(8.58);
    // Weighted percentage = (90*4 + 77*3 + 85.5*4 + 91*1 + 65.5*4 + 86*4 + 70*4) / 24
    // = (360 + 231 + 342 + 91 + 262 + 344 + 280) / 24 = 1910 / 24 = 79.5833 -> 79.58
    expect(summary.creditWeightedPercentage).toBe(79.58);
    // Note: 79.58% would correspond to 7.96 if naively divided by 10, proving CPA (8.58) is credit-weighted grade points!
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
      marks: { internal: 50, external: null, practical: null, ta: null },
    };

    const resMissing = calculateSubjectResult(
      missingExt,
      defaultTa,
      defaultScale
    );
    expect(resMissing.isMarksComplete).toBe(false);
    expect(resMissing.finalScore).toBeNull();
    expect(resMissing.missingFields).toContain('external');

    const zeroExt: SubjectDefinition = {
      ...missingExt,
      marks: { internal: 50, external: 0, practical: null, ta: null },
    };
    const resZero = calculateSubjectResult(zeroExt, defaultTa, defaultScale);
    expect(resZero.isMarksComplete).toBe(true);
    expect(resZero.combinedOriginalOutOf140).toBe(50);
    expect(resZero.finalScore).toBe(14.29); // (50/140)*40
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
      marks: { internal: -1, external: 85, practical: 45, ta: 12 },
    };

    const res = calculateSubjectResult(invalidSubj, defaultTa, defaultScale);
    expect(res.isValid).toBe(false);
    expect(res.isMarksComplete).toBe(false);
    expect(res.errors.internal).toBeDefined();
    expect(res.errors.external).toBeDefined();
    expect(res.errors.practical).toBeDefined();
    expect(res.errors.ta).toBeDefined();
    expect(res.finalScore).toBeNull();
  });
});
