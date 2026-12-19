import { Award, BookOpen, CheckCircle2, Percent } from 'lucide-react';
import { formatDecimal, type ScpaSummary } from '../lib/calculator';

interface SummaryCardsProps {
  summary: ScpaSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const scpaDisplay =
    summary.scpa !== null ? formatDecimal(summary.scpa, 2, 4) : '—';
  const pctDisplay =
    summary.creditWeightedPercentage !== null
      ? `${formatDecimal(summary.creditWeightedPercentage, 2, 2)}%`
      : '—';

  const pendingCount =
    summary.totalSubjectsCount - summary.completedSubjectsCount;

  return (
    <section
      aria-label="Semester Summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Card 1: Final SCPA */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-white shadow-sm dark:border-indigo-500/30">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              Final SCPA
            </p>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono-num text-3xl font-bold tracking-tight">
                {scpaDisplay}
              </span>
              {summary.scpa !== null && (
                <span className="font-mono-num text-sm font-medium text-indigo-200">
                  / 1.00
                </span>
              )}
            </div>
          </div>
          <div className="rounded-xl bg-white/15 p-2.5 backdrop-blur-xs">
            <Award className="h-5 w-5 text-white" />
          </div>
        </div>
        <p className="mt-3 text-xs text-indigo-100/90">
          {summary.completedCredits > 0 ? (
            <>
              {formatDecimal(summary.totalWeightedGrades, 2, 4)} weighted ÷{' '}
              {summary.completedCredits} cr
            </>
          ) : (
            'Enter complete marks to compute SCPA'
          )}
        </p>
      </div>

      {/* Card 2: Total Credits */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Credits
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
                {summary.completedCredits}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                / {summary.totalConfiguredCredits} total
              </span>
            </div>
          </div>
          <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {summary.unconfirmedCreditSubjects.length > 0
            ? `${summary.unconfirmedCreditSubjects.length} subject awaiting credits`
            : 'All subject credits configured'}
        </p>
      </div>

      {/* Card 3: Total Subjects */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Subjects Completed
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
                {summary.completedSubjectsCount}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                of {summary.totalSubjectsCount} subjects
              </span>
            </div>
          </div>
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          {pendingCount === 0 && summary.totalSubjectsCount > 0
            ? 'All subjects included in SCPA'
            : `${pendingCount} incomplete`}
        </p>
      </div>

      {/* Card 4: Overall Equivalent Percentage */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Equivalent Marks %
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
                {pctDisplay}
              </span>
            </div>
          </div>
          <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
            <Percent className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          SCPA × 100 (credit-weighted score percentage)
        </p>
      </div>
    </section>
  );
}
