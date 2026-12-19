import { Plus, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { ExamPattern } from '../lib/calculator';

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
        setError(
          'Credits must be between 0.5 and 20 (or leave blank to confirm later).'
        );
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
              Pattern 1 (Cat A) — No Practical Exam (Int 60 + Ext 80 → Scaled to
              40)
            </option>
            <option value="B">
              Pattern 2 (Cat B) — No External Exam (Int 60 + Prac 40 → Total
              100)
            </option>
            <option value="C">
              Pattern 3 (Cat C) — External + Practical (Int 60 + Ext 80→25 +
              Prac 40→15)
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
      subtitle="This clears all entered marks and custom subjects from local storage."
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
