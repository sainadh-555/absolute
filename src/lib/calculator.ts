export type ExamPattern = 'A' | 'B' | 'C';

export interface SubjectMarksInput {
  internal: number | null;
  external: number | null;
  practical: number | null;
}

export interface SubjectDefinition {
  id: string;
  name: string;
  alias?: string;
  code: string;
  credits: number | null;
  pattern: ExamPattern;
  isPredefined: boolean;
  marks: SubjectMarksInput;
}

export interface FieldValidationErrors {
  internal?: string;
  external?: string;
  practical?: string;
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
  isEligibleForScpa: boolean;
  missingFields: Array<'internal' | 'external' | 'practical' | 'credits'>;
  errors: FieldValidationErrors;

  // Raw inputs (null if not entered)
  internal: number | null;
  external: number | null;
  practical: number | null;

  // Pattern-specific scaled components (kept unrounded internally for precision)
  scaledExternal: number | null; // Pattern 1: /40, Pattern 3: /25, Pattern 2: null
  scaledExternalMax: 40 | 25 | null;
  scaledPractical: number | null; // Pattern 3: /15, Pattern 1 & 2: null
  scaledPracticalMax: 15 | null;

  // Final total out of 100 and direct decimal Subject Grade
  maxScore: 100;
  finalScore: number | null; // unrounded exact value out of 100
  subjectGrade: number | null; // exact: finalScore / 100
  percentage: number | null; // exact: finalScore (since maxScore = 100)

  // SCPA contribution (unrounded exact value)
  weightedGrade: number | null; // subjectGrade * credits
}

export interface ScpaSummary {
  resultsBySubjectId: Record<string, SubjectCalculationResult>;
  completedSubjects: SubjectDefinition[];
  incompleteSubjects: SubjectDefinition[];
  unconfirmedCreditSubjects: SubjectDefinition[];
  totalSubjectsCount: number;
  completedSubjectsCount: number;
  totalConfiguredCredits: number;
  completedCredits: number;
  totalWeightedGrades: number;
  scpa: number | null;
  creditWeightedPercentage: number | null;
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
    maxScore: 100;
    formulaText: string;
    usesInternal: boolean;
    usesExternal: boolean;
    usesPractical: boolean;
  }
> = {
  A: {
    code: 'A',
    shortTitle: 'Pattern 1',
    title: 'Internal + External (No Practical)',
    description: 'Internal (60) + Scaled External (80→40) → Total 100',
    maxScore: 100,
    formulaText: 'Internal + (External / 80 × 40)',
    usesInternal: true,
    usesExternal: true,
    usesPractical: false,
  },
  B: {
    code: 'B',
    shortTitle: 'Pattern 2',
    title: 'Internal + Practical (No External)',
    description: 'Internal (60) + Practical (40) → Total 100',
    maxScore: 100,
    formulaText: 'Internal + Practical',
    usesInternal: true,
    usesExternal: false,
    usesPractical: true,
  },
  C: {
    code: 'C',
    shortTitle: 'Pattern 3',
    title: 'Internal + External + Practical',
    description:
      'Internal (60) + Scaled External (80→25) + Scaled Practical (40→15) → Total 100',
    maxScore: 100,
    formulaText: 'Internal + (External / 80 × 25) + (Practical / 40 × 15)',
    usesInternal: true,
    usesExternal: true,
    usesPractical: true,
  },
};

export function formatDecimal(
  value: number,
  minDecimals = 2,
  maxDecimals = 4
): string {
  const rounded = Number(value.toFixed(maxDecimals));
  const normalized = Object.is(rounded, -0) ? 0 : rounded;
  const raw = normalized.toString();
  const dotIdx = raw.indexOf('.');
  if (dotIdx === -1) {
    return minDecimals > 0 ? `${raw}.${'0'.repeat(minDecimals)}` : raw;
  }
  const fracLen = raw.length - dotIdx - 1;
  if (fracLen < minDecimals) {
    return `${raw}${'0'.repeat(minDecimals - fracLen)}`;
  }
  return raw;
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

export function calculateSubjectResult(
  subject: SubjectDefinition
): SubjectCalculationResult {
  const meta = PATTERN_METADATA[subject.pattern];
  const maxScore = meta.maxScore;
  const { internal, external, practical } = subject.marks;

  const errors: FieldValidationErrors = {};
  const missingFields: Array<'internal' | 'external' | 'practical' | 'credits'> =
    [];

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

  const creditErr = validateCredits(subject.credits);
  const hasConfirmedCredits = !creditErr && subject.credits !== null;
  if (subject.credits === null) {
    missingFields.push('credits');
  } else if (creditErr) {
    errors.credits = creditErr;
  }

  const markErrorsExist = Boolean(
    errors.internal || errors.external || errors.practical
  );
  const requiredMarksPresent =
    (!meta.usesInternal || internal !== null) &&
    (!meta.usesExternal || external !== null) &&
    (!meta.usesPractical || practical !== null);

  const isMarksComplete = requiredMarksPresent && !markErrorsExist;
  const isValid = !markErrorsExist && !creditErr;

  let scaledExternal: number | null = null;
  let scaledExternalMax: 40 | 25 | null = null;
  let scaledPractical: number | null = null;
  let scaledPracticalMax: 15 | null = null;
  let finalScore: number | null = null;

  if (isMarksComplete) {
    if (subject.pattern === 'A' && internal !== null && external !== null) {
      scaledExternalMax = 40;
      scaledExternal = (external / 80) * 40;
      finalScore = internal + scaledExternal;
    } else if (
      subject.pattern === 'B' &&
      internal !== null &&
      practical !== null
    ) {
      finalScore = internal + practical;
    } else if (
      subject.pattern === 'C' &&
      internal !== null &&
      external !== null &&
      practical !== null
    ) {
      scaledExternalMax = 25;
      scaledExternal = (external / 80) * 25;
      scaledPracticalMax = 15;
      scaledPractical = (practical / 40) * 15;
      finalScore = internal + scaledExternal + scaledPractical;
    }
  }

  // Subject Grade = Final Total Marks / 100 (full decimal precision)
  const subjectGrade = finalScore !== null ? finalScore / 100 : null;
  const percentage = subjectGrade !== null ? subjectGrade * 100 : null;

  const isEligibleForScpa =
    isMarksComplete &&
    hasConfirmedCredits &&
    subjectGrade !== null &&
    subject.credits !== null;

  const weightedGrade =
    isEligibleForScpa && subjectGrade !== null && subject.credits !== null
      ? subjectGrade * subject.credits
      : null;

  return {
    subjectId: subject.id,
    pattern: subject.pattern,
    isValid,
    isMarksComplete,
    hasConfirmedCredits,
    isEligibleForScpa,
    missingFields,
    errors,
    internal,
    external: meta.usesExternal ? external : null,
    practical: meta.usesPractical ? practical : null,
    scaledExternal,
    scaledExternalMax,
    scaledPractical,
    scaledPracticalMax,
    maxScore,
    finalScore,
    subjectGrade,
    percentage,
    weightedGrade,
  };
}

export function calculateSemesterScpa(
  subjects: SubjectDefinition[]
): ScpaSummary {
  const resultsBySubjectId: Record<string, SubjectCalculationResult> = {};
  const completedSubjects: SubjectDefinition[] = [];
  const incompleteSubjects: SubjectDefinition[] = [];
  const unconfirmedCreditSubjects: SubjectDefinition[] = [];

  let totalConfiguredCredits = 0;
  let completedCredits = 0;
  let totalWeightedGrades = 0;

  for (const subject of subjects) {
    const result = calculateSubjectResult(subject);
    resultsBySubjectId[subject.id] = result;

    if (result.hasConfirmedCredits && subject.credits !== null) {
      totalConfiguredCredits += subject.credits;
    }

    if (result.isEligibleForScpa && subject.credits !== null) {
      completedSubjects.push(subject);
      completedCredits += subject.credits;
      totalWeightedGrades += result.weightedGrade ?? 0;
    } else if (!result.isMarksComplete) {
      incompleteSubjects.push(subject);
    } else if (!result.hasConfirmedCredits) {
      unconfirmedCreditSubjects.push(subject);
    } else {
      incompleteSubjects.push(subject);
    }
  }

  const scpa =
    completedCredits > 0 ? totalWeightedGrades / completedCredits : null;

  const creditWeightedPercentage = scpa !== null ? scpa * 100 : null;

  return {
    resultsBySubjectId,
    completedSubjects,
    incompleteSubjects,
    unconfirmedCreditSubjects,
    totalSubjectsCount: subjects.length,
    completedSubjectsCount: completedSubjects.length,
    totalConfiguredCredits,
    completedCredits,
    totalWeightedGrades,
    scpa,
    creditWeightedPercentage,
  };
}
