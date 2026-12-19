import { Plus, RotateCcw, ShieldAlert, ShieldCheck, Trash2, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  validateGradingScale,
  type ExamPattern,
  type GradeRule,
  type GradingScaleConfig,
  type TaCalculationMethod,
  type TaConfig,
} from '../lib/calculator';
import { createDefaultGradingScale } from '../lib/curriculum';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
}

function ModalShell({
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Add Subject Modal                                                          */
/* -------------------------------------------------------------------------- */

interface AddSubjectModalProps {
  onClose: () => void;
  onAdd: (data: {
    name: string;
    alias?: string;
    code: string;
    credits: number | null;
    pattern: ExamPattern;
  }) => void;
}

export function AddSubjectModal({ onClose, onAdd }: AddSubjectModalProps) {
  const [name, setName] = useState('');
  const [alias, setAlias] = useState('');
  const [code, setCode] = useState('');
  const [creditsRaw, setCreditsRaw] = useState('3');
  const [pattern, setPattern] = useState<ExamPattern>('C');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Subject name is required.');
      return;
    }
    if (!code.trim()) {
      setError('Course code is required.');
      return;
    }
    let parsedCredits: number | null = null;
    if (creditsRaw.trim() !== '') {
      const n = Number(creditsRaw);
      if (!Number.isFinite(n) || n <= 0 || n > 20) {
        setError('Credits must be between 0.5 and 20 (or leave blank to confirm later).');
        return;
      }
      parsedCredits = n;
    }

    onAdd({
      name: name.trim(),
      alias: alias.trim() || undefined,
      code: code.trim().toUpperCase(),
      credits: parsedCredits,
      pattern,
    });
    onClose();
  };

  return (
    <ModalShell
      title="Add Subject"
      subtitle="Add a missing or elective subject to the current semester"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Subject Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Computer Organization and Architecture"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Course Code *
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. 25EC206"
              className="font-mono-num mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Alias (Optional)
            </label>
            <input
              type="text"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="e.g. COA"
              className="font-mono-num mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Credits
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="20"
              value={creditsRaw}
              onChange={(e) => setCreditsRaw(e.target.value)}
              placeholder="3"
              className="font-mono-num mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Examination Pattern
          </label>
          <select
            value={pattern}
            onChange={(e) => setPattern(e.target.value as ExamPattern)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="A">
              Category A — No Practical Exam (Int 60 + Ext 80 → Scaled to 40)
            </option>
            <option value="B">
              Category B — No External Exam (Int 60 + Prac 40 → Total 100)
            </option>
            <option value="C">
              Category C — External + Practical (Int 60 + Ext 80→25 + Prac 40→15)
            </option>
          </select>
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* TA Configuration Modal                                                     */
/* -------------------------------------------------------------------------- */

interface TaConfigModalProps {
  taConfig: TaConfig;
  onSave: (next: TaConfig) => void;
  onClose: () => void;
}

export function TaConfigModal({
  taConfig,
  onSave,
  onClose,
}: TaConfigModalProps) {
  const [maxMarks, setMaxMarks] = useState(String(taConfig.maxMarks));
  const [method, setMethod] = useState<TaCalculationMethod>(taConfig.method);
  const [error, setError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(maxMarks);
    if (!Number.isFinite(num) || num <= 0 || num > 100) {
      setError('TA maximum marks must be between 1 and 100.');
      return;
    }
    onSave({ maxMarks: num, method });
    onClose();
  };

  return (
    <ModalShell
      title="TA Marks Configuration"
      subtitle="Configure optional Teacher Assessment (TA) maximum and score contribution method"
      onClose={onClose}
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Maximum TA Marks
          </label>
          <input
            type="number"
            min="1"
            max="100"
            step="1"
            value={maxMarks}
            onChange={(e) => setMaxMarks(e.target.value)}
            className="font-mono-num mt-1 w-32 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            TA Calculation Method
          </p>

          {(
            [
              {
                value: 'separate',
                title: 'Separate Display Only (Default)',
                desc: 'Shows TA marks and percentage separately without modifying the subject maximum score (40 or 100).',
              },
              {
                value: 'capped_additive',
                title: 'Additive (Capped at Subject Max)',
                desc: 'Adds TA to the base score and caps strictly at the subject max (min(MaxScore, BaseScore + TA)).',
              },
              {
                value: 'normalized_blend',
                title: 'Normalized Blend into Subject Max',
                desc: 'Rescales ((BaseScore + TA) ÷ (MaxScore + TAMax)) × MaxScore so TA contributes proportionally within 40 or 100.',
              },
            ] as const
          ).map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                method === opt.value
                  ? 'border-indigo-500 bg-indigo-50/50 dark:border-indigo-400 dark:bg-indigo-950/30'
                  : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40'
              }`}
            >
              <input
                type="radio"
                name="taMethod"
                value={opt.value}
                checked={method === opt.value}
                onChange={() => setMethod(opt.value)}
                className="mt-0.5 accent-indigo-600"
              />
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {opt.title}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {opt.desc}
                </div>
              </div>
            </label>
          ))}
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Apply TA Settings
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Grading Scale Configuration Modal                                          */
/* -------------------------------------------------------------------------- */

interface GradingScaleModalProps {
  gradingScale: GradingScaleConfig;
  onSave: (next: GradingScaleConfig) => void;
  onClose: () => void;
}

export function GradingScaleModal({
  gradingScale,
  onSave,
  onClose,
}: GradingScaleModalProps) {
  const [scaleName, setScaleName] = useState(gradingScale.scaleName);
  const [isOfficial, setIsOfficial] = useState(
    gradingScale.isOfficialConfigured
  );
  const [rules, setRules] = useState<GradeRule[]>(
    gradingScale.rules.map((r) => ({ ...r }))
  );

  const warnings = validateGradingScale(rules);

  const updateRule = (id: string, patch: Partial<GradeRule>) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const addRule = () => {
    setRules((prev) => [
      ...prev,
      {
        id: `grade-${Date.now()}`,
        letter: 'P',
        label: 'Custom',
        minPercent: 0,
        maxPercent: 0,
        gradePoint: 0,
      },
    ]);
  };

  const removeRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  const resetDefaults = () => {
    const def = createDefaultGradingScale();
    setScaleName(def.scaleName);
    setIsOfficial(false);
    setRules(def.rules);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      isOfficialConfigured: isOfficial,
      scaleName: scaleName.trim() || 'Custom Grading Scale',
      rules,
    });
    onClose();
  };

  return (
    <ModalShell
      title="Configure Grading Scale"
      subtitle="Boundaries use subject percentage (0–100%) so Category A (/40) and B/C (/100) subjects grade uniformly."
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
            isOfficial
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200'
          }`}
        >
          {isOfficial ? (
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div className="flex-1">
            <p className="font-semibold">
              {isOfficial
                ? 'Marked as Official College Grading Scale'
                : 'Official Grading Scale Not Yet Configured'}
            </p>
            <p className="mt-0.5 opacity-90">
              {isOfficial
                ? 'You have confirmed these boundaries match your official R25 C25 institution rules.'
                : 'Default boundaries are example values only. Edit them below and toggle confirmation once verified against your college circular.'}
            </p>
          </div>
          <label className="flex cursor-pointer items-center gap-1.5 font-semibold whitespace-nowrap">
            <input
              type="checkbox"
              checked={isOfficial}
              onChange={(e) => setIsOfficial(e.target.checked)}
              className="accent-emerald-600"
            />
            Mark Official
          </label>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Scale Name
            </label>
            <input
              type="text"
              value={scaleName}
              onChange={(e) => setScaleName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Example Defaults
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <th className="px-3 py-2">Grade</th>
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2">Min %</th>
                <th className="px-3 py-2">Max %</th>
                <th className="px-3 py-2">Grade Point</th>
                <th className="px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rules.map((rule) => (
                <tr key={rule.id}>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={rule.letter}
                      onChange={(e) =>
                        updateRule(rule.id, { letter: e.target.value })
                      }
                      className="font-mono-num w-14 rounded-lg border border-slate-200 bg-white px-2 py-1 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={rule.label}
                      onChange={(e) =>
                        updateRule(rule.id, { label: e.target.value })
                      }
                      className="w-full min-w-[110px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      step="0.01"
                      value={rule.minPercent}
                      onChange={(e) =>
                        updateRule(rule.id, {
                          minPercent: Number(e.target.value),
                        })
                      }
                      className="font-mono-num w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      step="0.01"
                      value={rule.maxPercent}
                      onChange={(e) =>
                        updateRule(rule.id, {
                          maxPercent: Number(e.target.value),
                        })
                      }
                      className="font-mono-num w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      step="0.5"
                      value={rule.gradePoint}
                      onChange={(e) =>
                        updateRule(rule.id, {
                          gradePoint: Number(e.target.value),
                        })
                      }
                      className="font-mono-num w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeRule(rule.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      title="Delete grade row"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={addRule}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Grade Tier
        </button>

        {warnings.length > 0 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300">
            <p className="font-semibold">Scale Warnings:</p>
            <ul className="mt-1 list-disc pl-4 space-y-0.5">
              {warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Save Grading Scale
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Reset Confirmation Modal                                                   */
/* -------------------------------------------------------------------------- */

interface ResetConfirmModalProps {
  onConfirm: () => void;
  onClose: () => void;
}

export function ResetConfirmModal({
  onConfirm,
  onClose,
}: ResetConfirmModalProps) {
  return (
    <ModalShell
      title="Reset All Data?"
      subtitle="This clears all entered marks, custom subjects, TA settings, and grading scale changes from local storage."
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Reset Everything
        </button>
      </div>
    </ModalShell>
  );
}
