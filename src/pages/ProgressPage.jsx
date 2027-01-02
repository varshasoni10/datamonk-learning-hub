import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CurriculumStrip from '../components/CurriculumStrip.jsx'
import WeeklyActivityChart from '../components/WeeklyActivityChart.jsx'
import { CURRICULUM_DOCS, getDocByPath } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES, REPO_INFO } from '../data/curriculumData.js'
import { QUIZZES } from '../data/quizData.js'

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
    return ''
  }
}

// GitBook-inspired pure-white Progress page.
export default function ProgressPage({
  completedPaths = [],
  quizAttempts = [],
  activityLog = [],
  onToggleCompleted,
  onResetProgress,
}) {
  const [confirmReset, setConfirmReset] = useState(false)

  const totalDocs = REPO_INFO.totalMarkdownFiles
  const completedCount = completedPaths.length
  const overallPercent = totalDocs > 0 ? Math.round((completedCount / totalDocs) * 100) : 0

  const averageScore = useMemo(() => {
    if (quizAttempts.length === 0) return null
    return Math.round(quizAttempts.reduce((acc, a) => acc + a.percent, 0) / quizAttempts.length)
  }, [quizAttempts])

  const passedIds = useMemo(
    () => new Set(quizAttempts.filter((a) => a.percent >= 75).map((a) => a.quizId)),
    [quizAttempts],
  )

  const moduleBreakdown = useMemo(() => {
    return LEARNING_MODULES.map((mod) => {
      const doneDocs = CURRICULUM_DOCS.filter(
        (d) => d.moduleId === mod.id && completedPaths.includes(d.path),
      ).length
      const pct = mod.docCount > 0 ? Math.round((doneDocs / mod.docCount) * 100) : 0
      const modAttempts = quizAttempts.filter((a) => a.moduleId === mod.id)
      const avgQuiz =
        modAttempts.length > 0
          ? Math.round(modAttempts.reduce((s, a) => s + a.percent, 0) / modAttempts.length)
          : null
      const bestQuiz =
        modAttempts.length > 0 ? Math.max(...modAttempts.map((a) => a.percent)) : null
      return { ...mod, doneDocs, pct, attemptCount: modAttempts.length, avgQuiz, bestQuiz }
    })
  }, [completedPaths, quizAttempts])

  const { strongTopics, weakTopics } = useMemo(() => {
    const bestByQuiz = new Map()
    for (const attempt of quizAttempts) {
      const existing = bestByQuiz.get(attempt.quizId)
      if (!existing || attempt.percent > existing.percent) {
        bestByQuiz.set(attempt.quizId, attempt)
      }
    }
    const items = Array.from(bestByQuiz.values())
    return {
      strongTopics: items.filter((a) => a.percent >= 75).sort((a, b) => b.percent - a.percent),
      weakTopics: items.filter((a) => a.percent < 75).sort((a, b) => a.percent - b.percent),
    }
  }, [quizAttempts])

  const completedDocsDetails = useMemo(
    () =>
      completedPaths
        .map(
          (path) =>
            getDocByPath(path) || {
              path,
              title: path.split('/').pop(),
              moduleId: '00_general',
              section: 'Guide',
            },
        )
        .reverse(),
    [completedPaths],
  )

  const hasData = completedCount > 0 || quizAttempts.length > 0
  const totalQuizzes = QUIZZES.length

  return (
    <div className="space-y-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="eyebrow">Progress</p>
          <h2 className="mt-3 text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#1F2937] sm:text-[42px]">
            Your learning summary
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-[#4B5563]">
            Track completed chapters, assessment scores, and weekly habits saved locally in your browser.
          </p>
        </div>

        <div>
          {confirmReset ? (
            <div className="flex items-center gap-2 rounded-full bg-[#FEF2F2] px-3 py-1.5">
              <span className="text-[12px] font-medium text-[#991B1B]">Reset?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress()
                  setConfirmReset(false)
                }}
                className="rounded-full bg-[#B91C1C] px-3 py-1 text-[11.5px] font-medium text-white"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-full bg-white px-3 py-1 text-[11.5px] font-medium text-[#1F2937]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!hasData}
              onClick={() => setConfirmReset(true)}
              className={`h-9 rounded-full px-4 text-[13px] font-medium transition ${
                hasData
                  ? 'bg-[#F3F4F6] text-[#1F2937] hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                  : 'cursor-not-allowed bg-[#F9FAFB] text-[#9CA3AF]'
              }`}
            >
              Reset progress
            </button>
          )}
        </div>
      </div>

      {/* Metrics + Strip */}
      <section className="border-y border-[#E5E7EB] py-8">
        <div className="mb-6 grid grid-cols-2 gap-y-5 sm:grid-cols-4 tabular-nums">
          <div>
            <p className="text-[12px] text-[#6B7280]">Completion</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#1F2937]">
              {overallPercent}%
            </p>
            <p className="mt-0.5 text-[12px] text-[#6B7280]">
              {completedCount} of {totalDocs} docs
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#6B7280]">Quiz attempts</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#1F2937]">
              {quizAttempts.length}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#6B7280]">Average score</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#1F2937]">
              {averageScore !== null ? `${averageScore}%` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#6B7280]">Passed (75%+)</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#111827]">
              {passedIds.size}/{totalQuizzes}
            </p>
          </div>
        </div>
        <CurriculumStrip completedPaths={completedPaths} />
      </section>

      {/* Activity & Scores */}
      <section className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow">This week</p>
          <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#1F2937]">
            Weekly activity
          </h3>
          <div className="mt-5">
            <WeeklyActivityChart activityLog={activityLog} />
          </div>
        </div>

        <div>
          <p className="eyebrow">Scores</p>
          <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#1F2937]">
            Performance by module
          </h3>
          {quizAttempts.length > 0 ? (
            <div className="mt-5 space-y-4">
              {moduleBreakdown
                .filter((m) => m.avgQuiz !== null)
                .map((m) => (
                  <div key={m.id}>
                    <div className="mb-1.5 flex items-center justify-between text-[13.5px]">
                      <span className="font-medium text-[#1F2937]">
                        <span className="tabular-nums mr-2 text-[#111827]">{m.number}</span>
                        {m.title}
                      </span>
                      <span className="tabular-nums font-semibold text-[#1F2937]">{m.avgQuiz}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                      <div
                        className={`h-full rounded-full ${
                          m.avgQuiz >= 75 ? 'bg-[#111827]' : 'bg-[#6B7280]'
                        }`}
                        style={{ width: `${m.avgQuiz}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="mt-5 text-[14px] text-[#6B7280]">
              No assessment scores yet.{' '}
              <Link to="/assessments" className="font-medium text-[#111827] hover:underline">
                Take your first assessment
              </Link>
              .
            </p>
          )}
        </div>
      </section>

      {/* Strong vs Review */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="gb-card p-7">
          <p className="eyebrow">Strong topics</p>
          <h3 className="mt-2 text-[20px] font-semibold text-[#1F2937]">75% and above</h3>
          {strongTopics.length > 0 ? (
            <ul className="mt-4 divide-y divide-[#E5E7EB]">
              {strongTopics.map((item) => (
                <li key={item.quizId} className="flex items-center justify-between py-2.5 text-[14px]">
                  <span className="truncate font-medium text-[#1F2937]">{item.quizTitle}</span>
                  <span className="tabular-nums font-semibold text-[#111827]">{item.percent}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[13.5px] text-[#6B7280]">
              Score 75% or higher on an assessment to list it here.
            </p>
          )}
        </div>

        <div className="gb-card p-7">
          <p className="eyebrow">Needs review</p>
          <h3 className="mt-2 text-[20px] font-semibold text-[#1F2937]">Below 75%</h3>
          {weakTopics.length > 0 ? (
            <ul className="mt-4 divide-y divide-[#E5E7EB]">
              {weakTopics.map((item) => (
                <li key={item.quizId} className="flex items-center justify-between py-2.5 text-[14px]">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#1F2937]">{item.quizTitle}</p>
                    <Link
                      to={`/assessments?module=${encodeURIComponent(item.moduleId)}&quiz=${encodeURIComponent(item.quizId)}`}
                      className="text-[12px] font-medium text-[#111827] hover:underline"
                    >
                      Retake
                    </Link>
                  </div>
                  <span className="tabular-nums font-semibold text-[#111827]">{item.percent}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[13.5px] text-[#6B7280]">
              Nothing flagged below 75%.
            </p>
          )}
        </div>
      </section>

      {/* Module Breakdown */}
      <section>
        <p className="eyebrow">Modules</p>
        <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#1F2937]">
          Completion breakdown
        </h3>

        <div className="mt-5 overflow-x-auto border-y border-[#E5E7EB]">
          <table className="w-full min-w-[600px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[12px] font-medium text-[#6B7280]">
                <th className="py-3 pr-4">Module</th>
                <th className="px-3 py-3">Guides</th>
                <th className="px-3 py-3">Best quiz</th>
                <th className="py-3 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {moduleBreakdown.map((mod) => (
                <tr key={mod.id} className="hover:bg-[#F9FAFB]">
                  <td className="py-3.5 pr-4 font-medium text-[#1F2937]">
                    <span className="tabular-nums mr-2.5 text-[12px] font-semibold text-[#111827]">
                      {mod.number}
                    </span>
                    {mod.title}
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#E5E7EB]">
                        <div
                          className="h-full rounded-full bg-[#111827]"
                          style={{ width: `${mod.pct}%` }}
                        />
                      </div>
                      <span className="tabular-nums text-[12.5px] text-[#4B5563]">
                        {mod.doneDocs}/{mod.docCount} ({mod.pct}%)
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 tabular-nums text-[13px]">
                    {mod.bestQuiz !== null ? `${mod.bestQuiz}%` : <span className="text-[#9CA3AF]">—</span>}
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <Link
                      to={`/docs?module=${mod.id}`}
                      className="text-[13px] font-medium text-[#111827] hover:underline"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assessment History */}
      <section>
        <p className="eyebrow">History</p>
        <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#1F2937] tabular-nums">
          Assessment attempts ({quizAttempts.length})
        </h3>
        {quizAttempts.length > 0 ? (
          <div className="mt-5 overflow-x-auto border-y border-[#E5E7EB]">
            <table className="w-full min-w-[540px] border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[12px] font-medium text-[#6B7280]">
                  <th className="py-3 pr-4">Assessment</th>
                  <th className="px-3 py-3">Score</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="py-3 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {quizAttempts.map((a, idx) => (
                  <tr key={`${a.quizId}-${a.submittedAt}-${idx}`} className="hover:bg-[#F9FAFB]">
                    <td className="py-3.5 pr-4 font-medium text-[#1F2937]">{a.quizTitle}</td>
                    <td className="tabular-nums px-3 py-3.5 text-[#4B5563]">
                      {a.score}/{a.total} ({a.percent}%)
                    </td>
                    <td className="tabular-nums px-3 py-3.5 text-[12.5px] text-[#6B7280]">
                      {formatDate(a.submittedAt)}
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <Link
                        to={`/assessments?module=${encodeURIComponent(a.moduleId)}&quiz=${encodeURIComponent(a.quizId)}`}
                        className="text-[13px] font-medium text-[#111827] hover:underline"
                      >
                        Retake
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-[14px] text-[#6B7280]">No attempts recorded yet.</p>
        )}
      </section>

      {/* Completed Lessons */}
      <section>
        <p className="eyebrow">Completed</p>
        <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#1F2937] tabular-nums">
          Finished chapters ({completedDocsDetails.length})
        </h3>
        {completedDocsDetails.length > 0 ? (
          <ul className="mt-4 divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
            {completedDocsDetails.map((doc) => (
              <li key={doc.path} className="flex items-center justify-between gap-3 py-3">
                <Link
                  to={
                    doc.moduleId !== '00_general'
                      ? `/docs?module=${encodeURIComponent(doc.moduleId)}&file=${encodeURIComponent(doc.path)}`
                      : `/docs?file=${encodeURIComponent(doc.path)}`
                  }
                  className="truncate text-[14px] font-medium text-[#1F2937] hover:text-[#111827]"
                >
                  {doc.title}
                </Link>
                <button
                  type="button"
                  onClick={() => onToggleCompleted(doc.path, doc)}
                  className="shrink-0 rounded-full bg-[#F3F4F6] px-3 py-1 text-[12px] font-medium text-[#4B5563] hover:bg-[#E5E7EB]"
                >
                  Undo
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-[14px] text-[#6B7280]">
            Open any guide and click <strong>Mark complete</strong> to track it here.
          </p>
        )}
      </section>
    </div>
  )
}
