import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard.jsx'
import {
  ArrowRightIcon,
  BarChartIcon,
  CheckCircleIcon,
  FileTextIcon,
  HelpCircleIcon,
} from '../components/Icons.jsx'
import { CURRICULUM_DOCS, getDocByPath } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES, REPO_INFO } from '../data/curriculumData.js'
import { QUIZZES } from '../data/quizData.js'

const ACCENT_BAR = {
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  violet: 'bg-violet-500',
  rose: 'bg-rose-500',
  amber: 'bg-amber-500',
  cyan: 'bg-cyan-500',
  teal: 'bg-teal-500',
  slate: 'bg-slate-500',
}

function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

// Progress Dashboard displaying overall completion, per-module progress bars,
// quiz attempt history, completed lessons, and safe local progress reset.
export default function ProgressPage({
  completedPaths = [],
  quizAttempts = [],
  aiQuizzes = [],
  onToggleCompleted,
  onResetProgress,
}) {
  const [confirmingReset, setConfirmingReset] = useState(false)

  const totalDocs = REPO_INFO.totalMarkdownFiles
  const completedCount = completedPaths.length
  const overallPercent = totalDocs > 0 ? Math.round((completedCount / totalDocs) * 100) : 0

  const averageScore = useMemo(() => {
    if (quizAttempts.length === 0) return null
    const sum = quizAttempts.reduce((acc, a) => acc + a.percent, 0)
    return Math.round(sum / quizAttempts.length)
  }, [quizAttempts])

  const totalQuizzesAvailable = QUIZZES.length + aiQuizzes.length
  const passedQuizIds = useMemo(
    () => new Set(quizAttempts.filter((a) => a.percent >= 75).map((a) => a.quizId)),
    [quizAttempts],
  )

  const moduleBreakdown = useMemo(() => {
    return LEARNING_MODULES.map((mod) => {
      const doneDocs = CURRICULUM_DOCS.filter(
        (doc) => doc.moduleId === mod.id && completedPaths.includes(doc.path),
      ).length
      const percent = mod.docCount > 0 ? Math.round((doneDocs / mod.docCount) * 100) : 0

      const modAttempts = quizAttempts.filter((a) => a.moduleId === mod.id)
      const bestQuizScore =
        modAttempts.length > 0
          ? Math.max(...modAttempts.map((a) => a.percent))
          : null

      return {
        ...mod,
        doneDocs,
        percent,
        attemptCount: modAttempts.length,
        bestQuizScore,
      }
    })
  }, [completedPaths, quizAttempts])

  const completedDocsDetails = useMemo(() => {
    return completedPaths
      .map((path) => getDocByPath(path) || { path, title: path.split('/').pop(), moduleId: '00_general', section: 'Guide' })
      .reverse()
  }, [completedPaths])

  const hasAnyProgress = completedCount > 0 || quizAttempts.length > 0

  return (
    <div className="space-y-6">
      {/* Summary banner */}
      <section className="rounded-2xl bg-slate-900 px-6 py-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Your Learning Progress
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Track completed documentation lessons, module mastery, and quiz scores stored locally in your browser.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {confirmingReset ? (
              <div className="flex items-center gap-2 rounded-xl bg-white/10 p-1.5 ring-1 ring-white/20">
                <span className="px-2 text-xs text-slate-200">Clear all progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress()
                    setConfirmingReset(false)
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!hasAnyProgress}
                onClick={() => setConfirmingReset(true)}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  hasAnyProgress
                    ? 'border-white/20 bg-white/10 text-white hover:bg-rose-500/80 hover:border-rose-400'
                    : 'cursor-not-allowed border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                Reset Progress
              </button>
            )}
          </div>
        </div>

        {/* Overall reading progress bar */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
            <span>Overall Curriculum Completion</span>
            <span className="text-white">
              {completedCount} / {totalDocs} docs ({overallPercent}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-indigo-400 transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Topics Completed"
          value={`${completedCount} / ${totalDocs}`}
          helperText={`${overallPercent}% of curriculum2`}
          icon={<CheckCircleIcon className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          label="Quiz Attempts"
          value={quizAttempts.length}
          helperText={aiQuizzes.length > 0 ? `${aiQuizzes.length} saved AI quizzes` : 'Built-in + AI quizzes'}
          icon={<HelpCircleIcon className="h-5 w-5" />}
          tone="indigo"
        />
        <StatCard
          label="Average Score"
          value={averageScore !== null ? `${averageScore}%` : '—'}
          helperText={quizAttempts.length > 0 ? 'Across all attempts' : 'No attempts yet'}
          icon={<BarChartIcon className="h-5 w-5" />}
          tone="sky"
        />
        <StatCard
          label="Quizzes Passed"
          value={`${passedQuizIds.size} / ${totalQuizzesAvailable}`}
          helperText="Score of 75% or higher"
          icon={<FileTextIcon className="h-5 w-5" />}
          tone="violet"
        />
      </section>

      {/* Module-by-module progress breakdown */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Module Progress Breakdown
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Reading progress and best quiz score for each of the 9 modules.
            </p>
          </div>
          <Link
            to="/docs?module=01_foundation"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Continue reading &rarr;
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {moduleBreakdown.map((mod) => (
            <div
              key={mod.id}
              className="flex flex-col rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Module {mod.number}
                  </span>
                  <h4 className="truncate text-sm font-semibold text-slate-900">
                    {mod.title}
                  </h4>
                </div>
                {mod.bestQuizScore !== null ? (
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      mod.bestQuizScore >= 75
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                    }`}
                  >
                    Quiz: {mod.bestQuizScore}%
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                    No quiz
                  </span>
                )}
              </div>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    {mod.doneDocs} / {mod.docCount} docs
                  </span>
                  <span className="font-semibold text-slate-800">{mod.percent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      ACCENT_BAR[mod.accent] || 'bg-indigo-500'
                    }`}
                    style={{ width: `${mod.percent}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 text-xs">
                <Link
                  to={`/docs?module=${mod.id}`}
                  className="font-semibold text-slate-700 hover:text-indigo-600"
                >
                  Open Docs
                </Link>
                <Link
                  to={`/quizzes?module=${mod.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Practice Quiz
                  <ArrowRightIcon className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quiz attempt history */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Quiz Attempt History
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Most recent quiz submissions across built-in and AI-generated quizzes.
            </p>
          </div>
          <Link
            to="/quizzes"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Go to Quizzes &rarr;
          </Link>
        </div>

        {quizAttempts.length > 0 ? (
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="border-b border-slate-200 px-4 py-2.5">Quiz</th>
                  <th className="border-b border-slate-200 px-4 py-2.5">Score</th>
                  <th className="border-b border-slate-200 px-4 py-2.5">Status</th>
                  <th className="border-b border-slate-200 px-4 py-2.5">Date</th>
                  <th className="border-b border-slate-200 px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {quizAttempts.map((attempt, idx) => {
                  const passed = attempt.percent >= 75
                  return (
                    <tr
                      key={`${attempt.quizId}-${attempt.submittedAt}-${idx}`}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{attempt.quizTitle}</p>
                        <p className="text-xs text-slate-400">{attempt.moduleId}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {attempt.score} / {attempt.total}{' '}
                        <span className="text-slate-500">({attempt.percent}%)</span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            passed
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                              : attempt.percent >= 50
                              ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                              : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                          }`}
                        >
                          {passed ? 'Passed' : 'Needs Review'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(attempt.submittedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/quizzes?module=${encodeURIComponent(attempt.moduleId)}&quiz=${encodeURIComponent(attempt.quizId)}`}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          Retake
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-8 text-center">
            <p className="text-sm font-semibold text-slate-800">No quizzes attempted yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Take your first MCQ quiz to start tracking scores and progress here.
            </p>
            <Link
              to="/quizzes"
              className="mt-3 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Browse Quizzes
            </Link>
          </div>
        )}
      </section>

      {/* Completed lessons list */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <h3 className="text-base font-semibold text-slate-900">
          Completed Lessons ({completedDocsDetails.length})
        </h3>

        {completedDocsDetails.length > 0 ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {completedDocsDetails.map((doc) => (
              <li
                key={doc.path}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-500" />
                  <div className="min-w-0">
                    <Link
                      to={
                        doc.moduleId !== '00_general'
                          ? `/docs?module=${encodeURIComponent(doc.moduleId)}&file=${encodeURIComponent(doc.path)}`
                          : `/docs?file=${encodeURIComponent(doc.path)}`
                      }
                      className="block truncate text-sm font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {doc.title}
                    </Link>
                    <p className="truncate text-xs text-slate-400">
                      {doc.section} · {doc.path}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleCompleted(doc.path)}
                  className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  Undo
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            No lessons marked complete yet. Open any document in{' '}
            <Link to="/docs" className="font-semibold text-indigo-600 hover:underline">
              Documentation
            </Link>{' '}
            and click <strong>Mark Complete</strong> to track it here.
          </p>
        )}
      </section>
    </div>
  )
}
