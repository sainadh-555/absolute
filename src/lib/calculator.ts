export type ExamPattern = 'A' | 'B' | 'C';

export type TaCalculationMethod =
  | 'separate'
  | 'capped_additive'
  | 'normalized_blend';

export interface TaConfig {
  maxMarks: number;
  method: TaCalculationMethod;
}

export interface GradeRule {
  id: string;
  letter: string;
  label: string;
  minPercent: number;
  maxPercent: number;
  gradePoint: number;
}

export interface GradingScaleConfig {
  isOfficialConfigured: boolean;
  scaleName: string;
  rules: GradeRule[];
}

export interface SubjectMarksInput {
  internal: number | null;
  external: number | null;
  practical: number | null;
  ta: number | null;
}

export interface SubjectDefinition {
  id: string;
  name: string;
  alias?: string;
  code: string;
  credits: number | null;
  pattern: ExamPattern;
  isPredefined: boolean;
  creditsConfirmedInPdf: boolean;
  marks: SubjectMarksInput;
}

export interface FieldValidationErrors {
  internal?: string;
  external?: string;
  practical?: string;
  ta?: string;
  credits?: string;
  code?: string;
  name?: string;
}

export interface SubjectCalculationResult {
  subjectId: string;
  pattern: ExamPattern;
  isValid: boolean;
  isMarksComplete: boolean;
  hasConfirmedCredits: boolean;
  isEligibleForCpa: boolean;
  missingFields: Array<'internal' | 'external' | 'practical' | 'credits'>;
  errors: FieldValidationErrors;

  // Raw inputs (null if not entered)
  internal: number | null;
  external: number | null;
  practical: number | null;
  ta: number | null;

  // Category-specific conversions
  combinedOriginalOutOf140: number | null; // Category A only
  scaledExternalOutOf25: number | null; // Category C only
  scaledPracticalOutOf15: number | null; // Category C only

  // Scores
  baseScore: number | null;
  maxScore: 40 | 100;
  taContributionToScore: number; // 0 when method === 'separate'
  taPercentage: number | null;
  finalScore: number | null;
  percentage: number | null;

  // Grade & CPA contribution
  gradeLetter: string | null;
  gradeLabel: string | null;
  gradePoint: number | null;
  weightedGradePoints: number | null;
  weightedPercentagePoints: number | null;
}

export interface CpaSummary {
  resultsBySubjectId: Record<string, SubjectCalculationResult>;
  completedSubjects: SubjectDefinition[];
  incompleteSubjects: SubjectDefinition[];
  unconfirmedCreditSubjects: SubjectDefinition[];
  totalSubjectsCount: number;
  completedSubjectsCount: number;
  totalConfiguredCredits: number;
  completedCredits: number;
  totalWeightedGradePoints: number;
  cpa: number | null;
  creditWeightedPercentage: number | null;
  maxPossibleGradePoint: number;
}

export const MARK_LIMITS = {
  internal: { min: 0, max: 60 },
  external: { min: 0, max: 80 },
  practical: { min: 0, max: 40 },
} as const;

export const PATTERN_METADATA: Record<
  ExamPattern,
  {
    code: ExamPattern;
    shortTitle: string;
    title: string;
    description: string;
    maxScore: 40 | 100;
    formulaText: string;
    usesInternal: boolean;
    usesExternal: boolean;
    usesPractical: boolean;
  }
> = {
  A: {
    code: 'A',
    shortTitle: 'Category A',
    title: 'No Practical Exam',
    description: 'Internal (60) + External (80) → Scaled from 140 to 40',
    maxScore: 40,
    formulaText: '((Internal + External) / 140) × 40',
    usesInternal: true,
    usesExternal: true,
    usesPractical: false,
  },
  B: {
    code: 'B',
    shortTitle: 'Category B',
    title: 'No External Exam',
    description: 'Internal (60) + Practical (40) → Direct Total out of 100',
    maxScore: 100,
    formulaText: 'Internal + Practical',
    usesInternal: true,
    usesExternal: false,
    usesPractical: true,
  },
  C: {
    code: 'C',
    shortTitle: 'Category C',
    title: 'External + Practical',
    description:
      'Internal (60) + Scaled External (80→25) + Scaled Practical (40→15)',
    maxScore: 100,
    formulaText: 'Internal + (External / 80 × 25) + (Practical / 40 × 15)',
    usesInternal: true,
    usesExternal: true,
    usesPractical: true,
  },
};

export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function validateMarkValue(
  value: number | null,
  min: number,
  max: number,
  label: string,
  required: boolean
): string | undefined {
  if (value === null) {
    return required ? `${label} is required` : undefined;
  }
  if (!Number.isFinite(value)) {
    return `${label} must be a valid number`;
  }
  if (value < min) {
    return `${label} cannot be negative (min ${min})`;
  }
  if (value > max) {
    return `${label} cannot exceed ${max}`;
  }
  return undefined;
}

export function validateCredits(credits: number | null): string | undefined {
  if (credits === null) {
    return 'Credits must be confirmed';
  }
  if (!Number.isFinite(credits) || credits <= 0) {
    return 'Credits must be greater than 0';
  }
  if (credits > 20) {
    return 'Credits cannot exceed 20';
  }
  return undefined;
}

export function matchGradeRule(
  percentage: number,
  gradingScale: GradingScaleConfig
): GradeRule | null {
  const roundedPct = roundTo(percentage, 2);
  const sortedRules = [...gradingScale.rules].sort(
    (a, b) => b.minPercent - a.minPercent
  );

  for (const rule of sortedRules) {
    if (roundedPct >= rule.minPercent && roundedPct <= rule.maxPercent) {
      return rule;
    }
  }
  return null;
}

export function validateGradingScale(rules: GradeRule[]): string[] {
  const warnings: string[] = [];
  if (rules.length === 0) {
    warnings.push('At least one grade rule is required.');
    return warnings;
  }

  const sorted = [...rules].sort((a, b) => b.minPercent - a.minPercent);
  for (let i = 0; i < sorted.length; i += 1) {
    const r = sorted[i];
    if (!r.letter.trim()) {
      warnings.push(`Row ${i + 1}: Letter grade cannot be empty.`);
    }
    if (r.minPercent < 0 || r.maxPercent > 100 || r.minPercent > r.maxPercent) {
      warnings.push(
        `Grade "${r.letter || i + 1}": Range (${r.minPercent}–${r.maxPercent}%) is invalid.`
      );
    }
    if (r.gradePoint < 0) {
      warnings.push(
        `Grade "${r.letter || i + 1}": Grade point cannot be negative.`
      );
    }
    if (i > 0) {
      const prev = sorted[i - 1];
      if (r.maxPercent >= prev.minPercent) {
        warnings.push(
          `Overlap detected between "${prev.letter}" (min ${prev.minPercent}%) and "${r.letter}" (max ${r.maxPercent}%).`
        );
      } else if (roundTo(prev.minPercent - r.maxPercent, 2) > 0.02) {
        warnings.push(
          `Gap detected between "${r.letter}" (max ${r.maxPercent}%) and "${prev.letter}" (min ${prev.minPercent}%).`
        );
      }
    }
  }

  return warnings;
}

export function calculateSubjectResult(
  subject: SubjectDefinition,
  taConfig: TaConfig,
  gradingScale: GradingScaleConfig
): SubjectCalculationResult {
  const meta = PATTERN_METADATA[subject.pattern];
  const maxScore = meta.maxScore;
  const { internal, external, practical, ta } = subject.marks;

  const errors: FieldValidationErrors = {};
  const missingFields: Array<'internal' | 'external' | 'practical' | 'credits'> =
    [];

  // Validate required mark fields strictly according to pattern
  if (meta.usesInternal) {
    if (internal === null) {
      missingFields.push('internal');
    } else {
      const err = validateMarkValue(
        internal,
        MARK_LIMITS.internal.min,
        MARK_LIMITS.internal.max,
        'Internal marks',
        true
      );
      if (err) errors.internal = err;
    }
  }

  if (meta.usesExternal) {
    if (external === null) {
      missingFields.push('external');
    } else {
      const err = validateMarkValue(
        external,
        MARK_LIMITS.external.min,
        MARK_LIMITS.external.max,
        'External marks',
        true
      );
      if (err) errors.external = err;
    }
  }

  if (meta.usesPractical) {
    if (practical === null) {
      missingFields.push('practical');
    } else {
      const err = validateMarkValue(
        practical,
        MARK_LIMITS.practical.min,
        MARK_LIMITS.practical.max,
        'Practical marks',
        true
      );
      if (err) errors.practical = err;
    }
  }

  // Validate optional TA marks
  const effectiveTaMax =
    Number.isFinite(taConfig.maxMarks) && taConfig.maxMarks > 0
      ? taConfig.maxMarks
      : 10;
  if (ta !== null) {
    const err = validateMarkValue(ta, 0, effectiveTaMax, 'TA marks', false);
    if (err) errors.ta = err;
  }

  // Validate credits
  const creditErr = validateCredits(subject.credits);
  const hasConfirmedCredits = !creditErr && subject.credits !== null;
  if (subject.credits === null) {
    missingFields.push('credits');
  } else if (creditErr) {
    errors.credits = creditErr;
  }

  const markErrorsExist = Boolean(
    errors.internal || errors.external || errors.practical || errors.ta
  );
  const requiredMarksPresent =
    (!meta.usesInternal || internal !== null) &&
    (!meta.usesExternal || external !== null) &&
    (!meta.usesPractical || practical !== null);

  const isMarksComplete = requiredMarksPresent && !markErrorsExist;
  const isValid = !markErrorsExist && !creditErr;

  let combinedOriginalOutOf140: number | null = null;
  let scaledExternalOutOf25: number | null = null;
  let scaledPracticalOutOf15: number | null = null;
  let baseScore: number | null = null;

  if (isMarksComplete) {
    if (subject.pattern === 'A' && internal !== null && external !== null) {
      combinedOriginalOutOf140 = roundTo(internal + external, 2);
      baseScore = ((internal + external) / 140) * 40;
    } else if (
      subject.pattern === 'B' &&
      internal !== null &&
      practical !== null
    ) {
      baseScore = internal + practical;
    } else if (
      subject.pattern === 'C' &&
      internal !== null &&
      external !== null &&
      practical !== null
    ) {
      scaledExternalOutOf25 = (external / 80) * 25;
      scaledPracticalOutOf15 = (practical / 40) * 15;
      baseScore = internal + scaledExternalOutOf25 + scaledPracticalOutOf15;
    }
  }

  const taPercentage =
    ta !== null && !errors.ta ? roundTo((ta / effectiveTaMax) * 100, 2) : null;

  let finalScore: number | null = null;
  let taContributionToScore = 0;

  if (baseScore !== null) {
    if (ta !== null && !errors.ta) {
      if (taConfig.method === 'separate') {
        finalScore = baseScore;
        taContributionToScore = 0;
      } else if (taConfig.method === 'capped_additive') {
        finalScore = Math.min(maxScore, baseScore + ta);
        taContributionToScore = roundTo(finalScore - baseScore, 2);
      } else {
        // normalized_blend: keeps maxScore strictly capped at 40 or 100
        finalScore = ((baseScore + ta) / (maxScore + effectiveTaMax)) * maxScore;
        taContributionToScore = roundTo(finalScore - baseScore, 2);
      }
    } else {
      finalScore = baseScore;
      taContributionToScore = 0;
    }
  }

  const percentage =
    finalScore !== null ? roundTo((finalScore / maxScore) * 100, 2) : null;

  const matchedRule =
    percentage !== null ? matchGradeRule(percentage, gradingScale) : null;

  const gradeLetter = matchedRule ? matchedRule.letter : null;
  const gradeLabel = matchedRule ? matchedRule.label : null;
  const gradePoint = matchedRule ? matchedRule.gradePoint : null;

  const isEligibleForCpa =
    isMarksComplete &&
    hasConfirmedCredits &&
    gradePoint !== null &&
    subject.credits !== null;

  const weightedGradePoints =
    isEligibleForCpa && gradePoint !== null && subject.credits !== null
      ? roundTo(gradePoint * subject.credits, 2)
      : null;

  const weightedPercentagePoints =
    isMarksComplete &&
    hasConfirmedCredits &&
    percentage !== null &&
    subject.credits !== null
      ? roundTo(percentage * subject.credits, 2)
      : null;

  return {
    subjectId: subject.id,
    pattern: subject.pattern,
    isValid,
    isMarksComplete,
    hasConfirmedCredits,
    isEligibleForCpa,
    missingFields,
    errors,
    internal,
    external: meta.usesExternal ? external : null,
    practical: meta.usesPractical ? practical : null,
    ta,
    combinedOriginalOutOf140,
    scaledExternalOutOf25:
      scaledExternalOutOf25 !== null ? roundTo(scaledExternalOutOf25, 2) : null,
    scaledPracticalOutOf15:
      scaledPracticalOutOf15 !== null
        ? roundTo(scaledPracticalOutOf15, 2)
        : null,
    baseScore: baseScore !== null ? roundTo(baseScore, 2) : null,
    maxScore,
    taContributionToScore,
    taPercentage,
    finalScore: finalScore !== null ? roundTo(finalScore, 2) : null,
    percentage,
    gradeLetter,
    gradeLabel,
    gradePoint,
    weightedGradePoints,
    weightedPercentagePoints,
  };
}

export function calculateSemesterCpa(
  subjects: SubjectDefinition[],
  taConfig: TaConfig,
  gradingScale: GradingScaleConfig
): CpaSummary {
  const resultsBySubjectId: Record<string, SubjectCalculationResult> = {};
  const completedSubjects: SubjectDefinition[] = [];
  const incompleteSubjects: SubjectDefinition[] = [];
  const unconfirmedCreditSubjects: SubjectDefinition[] = [];

  let totalConfiguredCredits = 0;
  let completedCredits = 0;
  let totalWeightedGradePoints = 0;
  let totalWeightedPercentage = 0;

  for (const subject of subjects) {
    const result = calculateSubjectResult(subject, taConfig, gradingScale);
    resultsBySubjectId[subject.id] = result;

    if (result.hasConfirmedCredits && subject.credits !== null) {
      totalConfiguredCredits += subject.credits;
    }

    if (result.isEligibleForCpa && subject.credits !== null) {
      completedSubjects.push(subject);
      completedCredits += subject.credits;
      totalWeightedGradePoints += result.weightedGradePoints ?? 0;
      totalWeightedPercentage += result.weightedPercentagePoints ?? 0;
    } else if (!result.isMarksComplete) {
      incompleteSubjects.push(subject);
    } else if (!result.hasConfirmedCredits) {
      unconfirmedCreditSubjects.push(subject);
    } else {
      incompleteSubjects.push(subject);
    }
  }

  const cpa =
    completedCredits > 0
      ? roundTo(totalWeightedGradePoints / completedCredits, 2)
      : null;

  const creditWeightedPercentage =
    completedCredits > 0
      ? roundTo(totalWeightedPercentage / completedCredits, 2)
      : null;

  const maxPossibleGradePoint = gradingScale.rules.reduce(
    (max, rule) => Math.max(max, rule.gradePoint),
    10
  );

  return {
    resultsBySubjectId,
    completedSubjects,
    incompleteSubjects,
    unconfirmedCreditSubjects,
    totalSubjectsCount: subjects.length,
    completedSubjectsCount: completedSubjects.length,
    totalConfiguredCredits: roundTo(totalConfiguredCredits, 2),
    completedCredits: roundTo(completedCredits, 2),
    totalWeightedGradePoints: roundTo(totalWeightedGradePoints, 2),
    cpa,
    creditWeightedPercentage,
    maxPossibleGradePoint,
  };
}
