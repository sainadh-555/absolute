import { Calculator } from 'lucide-react';
import type { CpaSummary } from '../lib/calculator';

interface CpaBreakdownProps {
  summary: CpaSummary;
}

export function CpaBreakdown({ summary }: CpaBreakdownProps) {
  return (
    <section
      aria-label="CPA Calculation Breakdown"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              CPA Calculation Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Credit-weighted grade-point method: CPA = Σ (Grade Point ×
              Credits) ÷ Σ Credits
            </p>
          </div>
        </div>

        <div className="font-mono-num rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {summary.completedCredits > 0 ? (
            <>
              {summary.totalWeightedGradePoints} ÷ {summary.completedCredits} ={' '}
              <span className="text-indigo-600 dark:text-indigo-400">
                {summary.cpa?.toFixed(2)}
              </span>
            </>
          ) : (
            'Awaiting completed subjects'
          )}
        </div>
      </div>

      {summary.completedSubjects.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Complete at least one subject with confirmed credits to view the
          step-by-step CPA breakdown.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="overflow-x-auto lg:col-span-2">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-3">Completed Subject</th>
                  <th className="px-3 py-2 text-center">Grade</th>
                  <th className="px-3 py-2 text-right">Grade Point</th>
                  <th className="px-3 py-2 text-right">Credits</th>
                  <th className="py-2 pl-3 text-right">Weighted Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {summary.completedSubjects.map((subj) => {
                  const r = summary.resultsBySubjectId[subj.id];
                  return (
                    <tr key={subj.id}>
                      <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                        {subj.alias ? `${subj.alias} (${subj.code})` : subj.name}
                      </td>
                      <td className="px-3 py-2.5 text-center font-semibold text-indigo-600 dark:text-indigo-400">
                        {r.gradeLetter}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700 dark:text-slate-300">
                        {r.gradePoint}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-num text-slate-700 dark:text-slate-300">
                        {subj.credits}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono-num font-bold text-slate-900 dark:text-white">
                        {r.gradePoint} × {subj.credits} ={' '}
                        {r.weightedGradePoints}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 font-bold text-slate-900 dark:border-slate-700 dark:text-white">
                  <td className="pt-3 pr-3">Total</td>
                  <td className="px-3 pt-3" />
                  <td className="px-3 pt-3" />
                  <td className="px-3 pt-3 text-right font-mono-num">
                    {summary.completedCredits} cr
                  </td>
                  <td className="pt-3 pl-3 text-right font-mono-num text-indigo-600 dark:text-indigo-400">
                    {summary.totalWeightedGradePoints} pts
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Right side formula & marks vs CPA clarification */}
          <div className="flex flex-col justify-between gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
            <div className="space-y-3 text-xs">
              <div>
                <p className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Final CPA Result
                </p>
                <p className="mt-1 font-mono-num text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {summary.cpa?.toFixed(2)}{' '}
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    / {summary.maxPossibleGradePoint}
                  </span>
                </p>
                <p className="mt-1 font-mono-num text-[11px] text-slate-600 dark:text-slate-300">
                  = {summary.totalWeightedGradePoints} ÷{' '}
                  {summary.completedCredits}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-3 dark:border-slate-700">
                <p className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Credit-Weighted Marks Avg
                </p>
                <p className="mt-1 font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                  {summary.creditWeightedPercentage?.toFixed(2)}%
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Shown separately for reference. Official CPA is computed from
                  letter grade points × credits, not raw percentages directly.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
