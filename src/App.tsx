import {
  AlertTriangle,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Moon,
  Plus,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CpaBreakdown } from './components/CpaBreakdown';
import { IncompleteSection } from './components/IncompleteSection';
import {
  AddSubjectModal,
  GradingScaleModal,
  ResetConfirmModal,
  TaConfigModal,
} from './components/Modals';
import { ResultsTable } from './components/ResultsTable';
import { SubjectCard } from './components/SubjectCard';
import { SummaryCards } from './components/SummaryCards';
import {
  calculateSemesterCpa,
  PATTERN_METADATA,
  type ExamPattern,
  type GradingScaleConfig,
  type SubjectDefinition,
  type TaConfig,
} from './lib/calculator';
import { SEMESTERS, type SemesterId } from './lib/curriculum';
import { exportResultsAsCsv, exportResultsAsPdf } from './lib/export';
import {
  clearPersistedState,
  createDefaultAppState,
  loadPersistedState,
  savePersistedState,
  type PersistedAppState,
} from './lib/storage';

export function App() {
  const [state, setState] = useState<PersistedAppState>(() =>
    loadPersistedState()
  );

  const [showAddModal, setShowAddModal] = useState(false);
  const [showTaModal, setShowTaModal] = useState(false);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Persist to localStorage on every state update
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const activeSubjects = state.semesters[state.activeSemester];
  const activeSemesterMeta =
    SEMESTERS.find((s) => s.id === state.activeSemester) ?? SEMESTERS[0];

  const summary = useMemo(
    () =>
      calculateSemesterCpa(
        activeSubjects,
        state.taConfig,
        state.gradingScale
      ),
    [activeSubjects, state.taConfig, state.gradingScale]
  );

  const updateSubjects = (
    updater: (prev: SubjectDefinition[]) => SubjectDefinition[]
  ) => {
    setState((prev) => ({
      ...prev,
      semesters: {
        ...prev.semesters,
        [prev.activeSemester]: updater(prev.semesters[prev.activeSemester]),
      },
    }));
  };

  const handleUpdateMark = (
    subjectId: string,
    field: 'internal' | 'external' | 'practical' | 'ta',
    value: number | null
  ) => {
    updateSubjects((prev) =>
      prev.map((subj) =>
        subj.id === subjectId
          ? {
              ...subj,
              marks: {
                ...subj.marks,
                [field]: value,
              },
            }
          : subj
      )
    );
  };

  const handleUpdateSubjectMeta = (
    subjectId: string,
    patch: Partial<
      Pick<SubjectDefinition, 'name' | 'code' | 'credits' | 'pattern' | 'alias'>
    >
  ) => {
    updateSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== subjectId) return subj;
        const nextCredits =
          'credits' in patch ? patch.credits ?? null : subj.credits;
        return {
          ...subj,
          ...patch,
          credits: nextCredits,
        };
      })
    );
  };

  const handleAddSubject = (data: {
    name: string;
    alias?: string;
    code: string;
    credits: number | null;
    pattern: ExamPattern;
  }) => {
    const newSubject: SubjectDefinition = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: data.name,
      alias: data.alias,
      code: data.code,
      credits: data.credits,
      pattern: data.pattern,
      isPredefined: false,
      creditsConfirmedInPdf: false,
      marks: { internal: null, external: null, practical: null, ta: null },
    };
    updateSubjects((prev) => [...prev, newSubject]);
  };

  const handleRemoveSubject = (subjectId: string) => {
    updateSubjects((prev) => prev.filter((s) => s.id !== subjectId));
  };

  const handleResetAll = () => {
    clearPersistedState();
    const fresh = createDefaultAppState();
    setState((prev) => ({
      ...fresh,
      theme: prev.theme,
    }));
  };

  const handleSaveTaConfig = (next: TaConfig) => {
    setState((prev) => ({ ...prev, taConfig: next }));
  };

  const handleSaveGradingScale = (next: GradingScaleConfig) => {
    setState((prev) => ({ ...prev, gradingScale: next }));
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  return (
    <div className="min-h-screen pb-16">
      {/* Sticky Top Header */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                  R25 C25 GPA CALCULATOR
                </h1>
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  II YEAR
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeSemesterMeta.subtitle}
              </p>
            </div>
          </div>

          {/* Controls & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select Semester"
              value={state.activeSemester}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  activeSemester: e.target.value as SemesterId,
                }))
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {SEMESTERS.map((sem) => (
                <option key={sem.id} value={sem.id}>
                  {sem.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowGradeModal(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                state.gradingScale.isOfficialConfigured
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>
                {state.gradingScale.isOfficialConfigured
                  ? 'Official Scale'
                  : 'Grading Scale (Draft)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowTaModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>TA: /{state.taConfig.maxMarks}</span>
            </button>

            <div className="hidden h-5 w-px bg-slate-200 sm:block dark:bg-slate-800" />

            <button
              type="button"
              onClick={() =>
                exportResultsAsCsv(
                  activeSemesterMeta.label,
                  activeSubjects,
                  summary,
                  state.taConfig,
                  state.gradingScale
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Export results as CSV"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
              type="button"
              onClick={() =>
                exportResultsAsPdf(
                  activeSemesterMeta.label,
                  activeSubjects,
                  summary,
                  state.taConfig,
                  state.gradingScale
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              title="Export results as PDF"
            >
              <Download className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden sm:inline">PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
              title="Reset all data"
              aria-label="Reset all data"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              title={
                state.theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              aria-label="Toggle theme"
            >
              {state.theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6 lg:px-8">
        {/* Notice if official grading scale has not been confirmed */}
        {!state.gradingScale.isOfficialConfigured && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/25 dark:bg-amber-950/25 dark:text-amber-200">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>
                <strong>Official Grading Scale Not Configured:</strong> Currently
                using an editable example scale (O = 10 down to F = 0). Verify
                your college&apos;s official R25 C25 grade boundaries before
                finalizing.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowGradeModal(true)}
              className="rounded-lg bg-amber-900/10 px-3 py-1 font-semibold text-amber-950 transition hover:bg-amber-900/20 dark:bg-amber-400/15 dark:text-amber-100 dark:hover:bg-amber-400/25"
            >
              Configure Grading Scale
            </button>
          </div>
        )}

        {/* Summary KPI Cards */}
        <SummaryCards
          summary={summary}
          isOfficialScale={state.gradingScale.isOfficialConfigured}
        />

        {/* Examination Pattern Quick Reference */}
        <section
          aria-label="Examination Patterns"
          className="grid grid-cols-1 gap-3 md:grid-cols-3"
        >
          {(['A', 'B', 'C'] as const).map((cat) => {
            const p = PATTERN_METADATA[cat];
            return (
              <div
                key={cat}
                className="rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {p.shortTitle}: {p.title}
                  </span>
                  <span className="font-mono-num rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Max {p.maxScore}
                  </span>
                </div>
                <p className="mt-1 font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                  {p.formulaText}
                </p>
              </div>
            );
          })}
        </section>

        {/* Subject Input Section */}
        <section aria-label="Subject Marks Input" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Subjects &amp; Marks Entry
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calculations update live as you enter marks. Data saves
                automatically to your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Subject
            </button>
          </div>

          {activeSubjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No subjects in {activeSemesterMeta.label} yet.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Click &ldquo;Add Subject&rdquo; to build this semester&apos;s
                subject list with Category A, B, or C patterns.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {activeSubjects.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  result={summary.resultsBySubjectId[subject.id]}
                  taConfig={state.taConfig}
                  onUpdateMark={handleUpdateMark}
                  onUpdateSubjectMeta={handleUpdateSubjectMeta}
                  onRemoveSubject={handleRemoveSubject}
                />
              ))}
            </div>
          )}
        </section>

        {/* Incomplete / Unconfirmed Subjects Shown Separately */}
        <IncompleteSection summary={summary} />

        {/* Detailed Subject-Wise Results Table */}
        <ResultsTable
          subjects={activeSubjects}
          summary={summary}
          taConfig={state.taConfig}
        />

        {/* CPA Breakdown */}
        <CpaBreakdown summary={summary} />
      </main>

      {/* Modals */}
      {showAddModal && (
        <AddSubjectModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddSubject}
        />
      )}
      {showTaModal && (
        <TaConfigModal
          taConfig={state.taConfig}
          onSave={handleSaveTaConfig}
          onClose={() => setShowTaModal(false)}
        />
      )}
      {showGradeModal && (
        <GradingScaleModal
          gradingScale={state.gradingScale}
          onSave={handleSaveGradingScale}
          onClose={() => setShowGradeModal(false)}
        />
      )}
      {showResetModal && (
        <ResetConfirmModal
          onConfirm={handleResetAll}
          onClose={() => setShowResetModal(false)}
        />
      )}
    </div>
  );
}

export default App;
