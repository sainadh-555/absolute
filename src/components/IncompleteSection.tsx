import { AlertCircle, Clock } from 'lucide-react';
import type { CpaSummary } from '../lib/calculator';

interface IncompleteSectionProps {
  summary: CpaSummary;
}

export function IncompleteSection({ summary }: IncompleteSectionProps) {
  const pending = [
    ...summary.incompleteSubjects.map((s) => ({
      subject: s,
      kind: 'incomplete' as const,
      result: summary.resultsBySubjectId[s.id],
    })),
    ...summary.unconfirmedCreditSubjects.map((s) => ({
      subject: s,
      kind: 'unconfirmed_credits' as const,
      result: summary.resultsBySubjectId[s.id],
    })),
  ];

  if (pending.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Incomplete Subjects"
      className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-5 dark:border-amber-500/25 dark:bg-amber-950/20"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-xl bg-amber-100 p-2 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
          <Clock className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h2 className="text-sm font-bold text-amber-950 dark:text-amber-100">
            Pending / Excluded from Final CPA ({pending.length})
          </h2>
          <p className="mt-0.5 text-xs text-amber-800/85 dark:text-amber-200/80">
            Missing marks are never silently treated as zero. Complete all
            required inputs and confirm credits to include these subjects in the
            CPA calculation.
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map(({ subject, kind, result }) => {
              const reasons: string[] = [];
              if (result.missingFields.includes('internal'))
                reasons.push('Missing Internal');
              if (result.missingFields.includes('external'))
                reasons.push('Missing External');
              if (result.missingFields.includes('practical'))
                reasons.push('Missing Practical');
              if (result.missingFields.includes('credits'))
                reasons.push('Credits Unconfirmed');
              if (result.errors.internal) reasons.push('Invalid Internal');
              if (result.errors.external) reasons.push('Invalid External');
              if (result.errors.practical) reasons.push('Invalid Practical');
              if (result.errors.ta) reasons.push('Invalid TA');
              if (result.errors.credits) reasons.push('Invalid Credits');
              if (
                reasons.length === 0 &&
                kind === 'incomplete' &&
                result.gradePoint === null
              ) {
                reasons.push('No matching grade band');
              }

              return (
                <div
                  key={subject.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-white/80 px-3 py-2 text-xs dark:border-amber-500/20 dark:bg-slate-900/70"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                      {subject.alias ? `${subject.alias} — ` : ''}
                      {subject.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      <span className="truncate">{reasons.join(' · ')}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
