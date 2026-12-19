import { AlertTriangle, Check, Edit3, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  MARK_LIMITS,
  PATTERN_METADATA,
  type ExamPattern,
  type SubjectCalculationResult,
  type SubjectDefinition,
  type TaConfig,
} from '../lib/calculator';

interface SubjectCardProps {
  subject: SubjectDefinition;
  result: SubjectCalculationResult;
  taConfig: TaConfig;
  onUpdateMark: (
    subjectId: string,
    field: 'internal' | 'external' | 'practical' | 'ta',
    value: number | null
  ) => void;
  onUpdateSubjectMeta: (
    subjectId: string,
    patch: Partial<
      Pick<SubjectDefinition, 'name' | 'code' | 'credits' | 'pattern' | 'alias'>
    >
  ) => void;
  onRemoveSubject: (subjectId: string) => void;
}

const PATTERN_BADGE_STYLES: Record<ExamPattern, string> = {
  A: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-400/25',
  B: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/25',
  C: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-400/25',
};

interface MarkInputFieldProps {
  id: string;
  label: string;
  max: number;
  value: number | null;
  error?: string;
  optional?: boolean;
  onChange: (val: number | null) => void;
}

function MarkInputField({
  id,
  label,
  max,
  value,
  error,
  optional = false,
  onChange,
}: MarkInputFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-1">
        <label
          htmlFor={id}
          className="text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
          {optional && (
            <span className="ml-1 text-[10px] font-normal text-slate-400">
              (opt)
            </span>
          )}
        </label>
        <span className="font-mono-num text-[11px] text-slate-400 dark:text-slate-500">
          / {max}
        </span>
      </div>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="any"
        placeholder="—"
        value={value === null ? '' : value}
        onChange={(e) => {
          const raw = e.target.value.trim();
          if (raw === '') {
            onChange(null);
            return;
          }
          const num = Number(raw);
          if (!Number.isNaN(num)) {
            onChange(num);
          }
        }}
        aria-invalid={Boolean(error)}
        className={`font-mono-num w-full rounded-xl border px-3 py-2 text-sm font-medium outline-none transition-all ${
          error
            ? 'border-rose-400 bg-rose-50/50 text-rose-900 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 dark:border-rose-500/70 dark:bg-rose-950/30 dark:text-rose-200'
            : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-800'
        }`}
      />
      {error && (
        <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
          {error}
        </span>
      )}
    </div>
  );
}

export function SubjectCard({
  subject,
  result,
  taConfig,
  onUpdateMark,
  onUpdateSubjectMeta,
  onRemoveSubject,
}: SubjectCardProps) {
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const meta = PATTERN_METADATA[subject.pattern];

  const taMethodLabel =
    taConfig.method === 'separate'
      ? 'Separate'
      : taConfig.method === 'capped_additive'
        ? 'Capped +'
        : 'Normalized';

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div>
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {subject.alias && (
                <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono-num text-[11px] font-bold tracking-wide text-white dark:bg-slate-100 dark:text-slate-900">
                  {subject.alias}
                </span>
              )}
              <span className="font-mono-num rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {subject.code || 'NO CODE'}
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${PATTERN_BADGE_STYLES[subject.pattern]}`}
                title={meta.description}
              >
                {meta.shortTitle}: {meta.title}
              </span>
              {!subject.creditsConfirmedInPdf && subject.credits === null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-400/25">
                  <AlertTriangle className="h-3 w-3" />
                  Credits Unconfirmed
                </span>
              )}
            </div>

            {isEditingMeta ? (
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={subject.name}
                  onChange={(e) =>
                    onUpdateSubjectMeta(subject.id, { name: e.target.value })
                  }
                  placeholder="Subject Name"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={subject.code}
                    onChange={(e) =>
                      onUpdateSubjectMeta(subject.id, { code: e.target.value })
                    }
                    placeholder="Course Code"
                    className="font-mono-num w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setIsEditingMeta(false)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    title="Done editing"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <h3 className="mt-2 text-base font-bold leading-snug text-slate-900 dark:text-white">
                {subject.name}
              </h3>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsEditingMeta((v) => !v)}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              title="Edit subject name or course code"
              aria-label={`Edit ${subject.name}`}
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onRemoveSubject(subject.id)}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
              title="Remove subject"
              aria-label={`Remove ${subject.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Configuration Bar: Credits & Pattern */}
        <div className="mt-3.5 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            <label
              htmlFor={`credits-${subject.id}`}
              className="text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Credits:
            </label>
            <input
              id={`credits-${subject.id}`}
              type="number"
              step="0.5"
              min="0.5"
              max="20"
              placeholder="Set"
              value={subject.credits === null ? '' : subject.credits}
              onChange={(e) => {
                const raw = e.target.value.trim();
                if (raw === '') {
                  onUpdateSubjectMeta(subject.id, { credits: null });
                  return;
                }
                const parsed = Number(raw);
                if (!Number.isNaN(parsed)) {
                  onUpdateSubjectMeta(subject.id, { credits: parsed });
                }
              }}
              className={`font-mono-num w-16 rounded-lg border px-2 py-1 text-center text-xs font-semibold outline-none transition ${
                result.errors.credits || subject.credits === null
                  ? 'border-amber-400 bg-amber-50 text-amber-900 focus:border-amber-500 dark:border-amber-500/60 dark:bg-amber-950/40 dark:text-amber-200'
                  : 'border-slate-200 bg-white text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white'
              }`}
            />
          </div>

          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <div className="flex flex-1 items-center gap-2 min-w-[180px]">
            <label
              htmlFor={`pattern-${subject.id}`}
              className="text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Pattern:
            </label>
            <select
              id={`pattern-${subject.id}`}
              value={subject.pattern}
              onChange={(e) =>
                onUpdateSubjectMeta(subject.id, {
                  pattern: e.target.value as ExamPattern,
                })
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="A">Category A — No Practical (/40)</option>
              <option value="B">Category B — No External (/100)</option>
              <option value="C">Category C — Ext + Prac (/100)</option>
            </select>
          </div>
        </div>

        {result.errors.credits && subject.credits !== null && (
          <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
            {result.errors.credits}
          </p>
        )}

        {/* Marks Input Grid */}
        <div
          className={`mt-4 grid gap-3 ${
            subject.pattern === 'C'
              ? 'grid-cols-2 sm:grid-cols-4'
              : 'grid-cols-2 sm:grid-cols-3'
          }`}
        >
          <MarkInputField
            id={`internal-${subject.id}`}
            label="Internal"
            max={MARK_LIMITS.internal.max}
            value={subject.marks.internal}
            error={result.errors.internal}
            onChange={(val) => onUpdateMark(subject.id, 'internal', val)}
          />

          {meta.usesExternal && (
            <MarkInputField
              id={`external-${subject.id}`}
              label="External"
              max={MARK_LIMITS.external.max}
              value={subject.marks.external}
              error={result.errors.external}
              onChange={(val) => onUpdateMark(subject.id, 'external', val)}
            />
          )}

          {meta.usesPractical && (
            <MarkInputField
              id={`practical-${subject.id}`}
              label="Practical"
              max={MARK_LIMITS.practical.max}
              value={subject.marks.practical}
              error={result.errors.practical}
              onChange={(val) => onUpdateMark(subject.id, 'practical', val)}
            />
          )}

          <MarkInputField
            id={`ta-${subject.id}`}
            label="TA Marks"
            max={taConfig.maxMarks}
            value={subject.marks.ta}
            error={result.errors.ta}
            optional
            onChange={(val) => onUpdateMark(subject.id, 'ta', val)}
          />
        </div>

        {/* Live Conversion Details */}
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/40">
          {subject.pattern === 'A' && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
              <span>
                Combined:{' '}
                <strong className="font-mono-num text-slate-900 dark:text-white">
                  {result.combinedOriginalOutOf140 !== null
                    ? `${result.combinedOriginalOutOf140} / 140`
                    : '— / 140'}
                </strong>
              </span>
              <span>
                Scaled (×40/140):{' '}
                <strong className="font-mono-num text-sky-700 dark:text-sky-300">
                  {result.baseScore !== null
                    ? `${result.baseScore} / 40`
                    : '— / 40'}
                </strong>
              </span>
            </div>
          )}

          {subject.pattern === 'B' && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
              <span>Formula: Internal + Practical (No External)</span>
              <span>
                Base Total:{' '}
                <strong className="font-mono-num text-emerald-700 dark:text-emerald-300">
                  {result.baseScore !== null
                    ? `${result.baseScore} / 100`
                    : '— / 100'}
                </strong>
              </span>
            </div>
          )}

          {subject.pattern === 'C' && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
              <span>
                Int:{' '}
                <strong className="font-mono-num text-slate-900 dark:text-white">
                  {result.internal ?? '—'}/60
                </strong>
              </span>
              <span>
                Ext Scaled:{' '}
                <strong className="font-mono-num text-indigo-700 dark:text-indigo-300">
                  {result.scaledExternalOutOf25 ?? '—'}/25
                </strong>
              </span>
              <span>
                Prac Scaled:{' '}
                <strong className="font-mono-num text-indigo-700 dark:text-indigo-300">
                  {result.scaledPracticalOutOf15 ?? '—'}/15
                </strong>
              </span>
            </div>
          )}

          {result.ta !== null && !result.errors.ta && (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-1.5 text-[11px] text-slate-500 dark:border-slate-700/60 dark:text-slate-400">
              <span>
                TA ({taMethodLabel}):{' '}
                <strong className="font-mono-num text-slate-800 dark:text-slate-200">
                  {result.ta} / {taConfig.maxMarks} ({result.taPercentage}%)
                </strong>
              </span>
              <span>
                Score impact:{' '}
                <strong className="font-mono-num">
                  {result.taContributionToScore >= 0 ? '+' : ''}
                  {result.taContributionToScore}
                </strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Result Bar */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        {result.isMarksComplete ? (
          <>
            <div className="flex items-baseline gap-3">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Final Score
                </span>
                <span className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                  {result.finalScore}
                  <span className="text-xs font-normal text-slate-400">
                    {' '}
                    / {result.maxScore}
                  </span>
                </span>
              </div>
              <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" />
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Percentage
                </span>
                <span className="font-mono-num text-base font-semibold text-slate-700 dark:text-slate-200">
                  {result.percentage}%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!result.hasConfirmedCredits && (
                <span className="rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Set credits for CPA
                </span>
              )}
              <div className="flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 dark:bg-indigo-950/60">
                <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
                  {result.gradeLetter ?? 'N/A'}
                </span>
                <span className="text-xs text-indigo-400">•</span>
                <span className="font-mono-num text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                  GP {result.gradePoint ?? '—'}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex w-full items-center justify-between text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {Object.keys(result.errors).some((k) => k !== 'credits')
                ? 'Fix invalid mark inputs to calculate'
                : 'Enter all required marks to calculate'}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Incomplete
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
