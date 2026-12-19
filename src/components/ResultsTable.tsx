import type {
  CpaSummary,
  SubjectDefinition,
  TaConfig,
} from '../lib/calculator';

interface ResultsTableProps {
  subjects: SubjectDefinition[];
  summary: CpaSummary;
  taConfig: TaConfig;
}

export function ResultsTable({
  subjects,
  summary,
  taConfig,
}: ResultsTableProps) {
  if (subjects.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Detailed Subject-Wise Results"
      className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Subject-Wise Result Table
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Original marks, pattern conversions, TA contribution, and grades
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              <th className="px-4 py-3">Subject &amp; Code</th>
              <th className="px-3 py-3 text-center">Cat</th>
              <th className="px-3 py-3 text-right">Credits</th>
              <th className="px-3 py-3 text-right">Internal (/60)</th>
              <th className="px-3 py-3 text-right">External (Scaled)</th>
              <th className="px-3 py-3 text-right">Practical (Scaled)</th>
              <th className="px-3 py-3 text-right">TA (/{taConfig.maxMarks})</th>
              <th className="px-3 py-3 text-right">Final Score</th>
              <th className="px-3 py-3 text-right">%</th>
              <th className="px-3 py-3 text-center">Grade</th>
              <th className="px-4 py-3 text-right">Grade Pt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {subjects.map((subj) => {
              const r = summary.resultsBySubjectId[subj.id];

              return (
                <tr
                  key={subj.id}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                >
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {subj.name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{subj.code || 'NO CODE'}</span>
                      {subj.alias && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {subj.alias}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3 text-center font-mono-num font-semibold text-slate-600 dark:text-slate-300">
                    {subj.pattern}
                  </td>

                  <td className="px-3 py-3 text-right font-mono-num">
                    {subj.credits !== null ? (
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {subj.credits}
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400">
                        Unconfirmed
                      </span>
                    )}
                  </td>

                  <td className="px-3 py-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                    {r.internal !== null ? `${r.internal}` : '—'}
                  </td>

                  <td className="px-3 py-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                    {subj.pattern === 'B' ? (
                      <span className="text-slate-400">N/A</span>
                    ) : r.external !== null ? (
                      <div>
                        <span>{r.external}/80</span>
                        {subj.pattern === 'C' &&
                          r.scaledExternalOutOf25 !== null && (
                            <div className="text-[10px] text-indigo-600 dark:text-indigo-400">
                              → {r.scaledExternalOutOf25}/25
                            </div>
                          )}
                        {subj.pattern === 'A' &&
                          r.combinedOriginalOutOf140 !== null && (
                            <div className="text-[10px] text-sky-600 dark:text-sky-400">
                              Comb: {r.combinedOriginalOutOf140}/140
                            </div>
                          )}
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>

                  <td className="px-3 py-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                    {subj.pattern === 'A' ? (
                      <span className="text-slate-400">N/A</span>
                    ) : r.practical !== null ? (
                      <div>
                        <span>{r.practical}/40</span>
                        {subj.pattern === 'C' &&
                          r.scaledPracticalOutOf15 !== null && (
                            <div className="text-[10px] text-indigo-600 dark:text-indigo-400">
                              → {r.scaledPracticalOutOf15}/15
                            </div>
                          )}
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>

                  <td className="px-3 py-3 text-right font-mono-num text-slate-700 dark:text-slate-300">
                    {r.ta !== null ? (
                      <div>
                        <span>{r.ta}</span>
                        {r.taContributionToScore !== 0 && (
                          <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                            {r.taContributionToScore > 0 ? '+' : ''}
                            {r.taContributionToScore}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td className="px-3 py-3 text-right font-mono-num font-bold text-slate-900 dark:text-white">
                    {r.finalScore !== null ? (
                      `${r.finalScore} / ${r.maxScore}`
                    ) : (
                      <span className="font-normal text-slate-400">
                        Incomplete
                      </span>
                    )}
                  </td>

                  <td className="px-3 py-3 text-right font-mono-num font-medium text-slate-700 dark:text-slate-300">
                    {r.percentage !== null ? `${r.percentage}%` : '—'}
                  </td>

                  <td className="px-3 py-3 text-center">
                    {r.gradeLetter ? (
                      <span className="inline-flex min-w-[2.2rem] justify-center rounded-md bg-indigo-50 px-2 py-0.5 font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {r.gradeLetter}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-right font-mono-num font-bold text-slate-900 dark:text-white">
                    {r.gradePoint !== null ? r.gradePoint : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
