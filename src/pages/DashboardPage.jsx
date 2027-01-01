import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import CurriculumStrip from '../components/CurriculumStrip.jsx'
import WeeklyActivityChart from '../components/WeeklyActivityChart.jsx'
import { CURRICULUM_DOCS } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES, REPO_INFO } from '../data/curriculumData.js'
import { QUIZZES } from '../data/quizData.js'
import { formatRelativeTime, getAssessmentMeta } from '../utils/assessmentMeta.js'

const ACTIVITY_VERB = {
  doc_completed: 'Completed',
  quiz_submitted: 'Submitted',
  bookmark_added: 'Saved',
  ai_quiz_created: 'Created quiz',
}

// GitBook-inspired pure-white, text-first Overview page.
// Zero images, generous breathing room, burnt-orange eyebrow labels,
// tight expressive headings, and serene #F9F9F8 numbered curriculum blocks.
export default function DashboardPage({
  profile,
  completedPaths = [],
  quizAttempts = [],
  recentlyViewed = [],
  activityLog = [],
}) {
  const totalDocs = REPO_INFO.totalMarkdownFiles
  const completedDocsCount = completedPaths.length
  const overallPercent = totalDocs > 0 ? Math.round((completedDocsCount / totalDocs) * 100) : 0

  const modulesWithProgress = useMemo(() => {
    return LEARNING_MODULES.map((mod) => {
      const done = CURRICULUM_DOCS.filter(
        (d) => d.moduleId === mod.id && completedPaths.includes(d.path),
      ).length
      const pct = mod.docCount > 0 ? Math.round((done / mod.docCount) * 100) : 0
      return { ...mod, done, pct }
    })
  }, [completedPaths])

  const completedModulesCount = modulesWithProgress.filter(
    (m) => m.docCount > 0 && m.done >= m.docCount,
  ).length

  const attemptedQuizIds = useMemo(
    () => new Set(quizAttempts.map((a) => a.quizId)),
    [quizAttempts],
  )

  const upcomingAssessments = useMemo(
    () => QUIZZES.filter((q) => !attemptedQuizIds.has(q.id)).slice(0, 4),
    [attemptedQuizIds],
  )

  const pendingAssessmentsCount = QUIZZES.filter((q) => !attemptedQuizIds.has(q.id)).length

  const continueDoc = useMemo(() => {
    if (recentlyViewed.length > 0) return recentlyViewed[0]
    return CURRICULUM_DOCS.find((d) => d.moduleId === '01_foundation') || CURRICULUM_DOCS[0]
  }, [recentlyViewed])

  const continueModule = modulesWithProgress.find((m) => m.id === continueDoc?.moduleId) || null

  const avgScore =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((sum, a) => sum + a.percent, 0) / quizAttempts.length)
      : null

  const greetingName = profile?.name && profile.name !== 'Learner' ? `, ${profile.name}` : ''

  return (
    <div className="space-y-20 lg:space-y-24">
      {/* Left-aligned GitBook editorial hero */}
      <section className="max-w-2xl">
        <p className="eyebrow">DataMonk Learning Hub</p>
        <h2 className="mt-3 text-[38px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[48px]">
          Build real engineering skills{greetingName}
        </h2>
        <p className="mt-5 max-w-[540px] text-[16px] leading-[1.6] text-[#525252]">
          {LEARNING_MODULES.length} structured modules and {totalDocs} technical guides covering Linux, Python, data engineering, generative AI, security, and DevOps — paired with timed assessments.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {continueDoc && (
            <Link
              to={
                continueDoc.moduleId && continueDoc.moduleId !== '00_general'
                  ? `/docs?module=${encodeURIComponent(continueDoc.moduleId)}&file=${encodeURIComponent(continueDoc.path)}`
                  : `/docs?file=${encodeURIComponent(continueDoc.path)}`
              }
              className="inline-flex h-10 items-center rounded-full bg-[#111111] px-5 text-[13.5px] font-medium text-white transition hover:bg-[#2A2A2A]"
            >
              {recentlyViewed.length > 0 ? `Resume: ${continueDoc.title}` : 'Start with Foundations'}
            </Link>
          )}
          <Link
            to="/assessments"
            className="inline-flex h-10 items-center rounded-full bg-[#F4F4F2] px-5 text-[13.5px] font-medium text-[#111111] transition hover:bg-[#EAEAE6]"
          >
            Browse assessments
          </Link>
        </div>
      </section>

      {/* Quiet Progress Overview Strip */}
      <section className="border-y border-[#EFEFEC] py-8">
        <div className="mb-6 grid grid-cols-2 gap-y-5 sm:grid-cols-4 tabular-nums">
          <div>
            <p className="text-[12px] text-[#787875]">Overall progress</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#111111]">
              {overallPercent}%
            </p>
            <p className="mt-0.5 text-[12px] text-[#787875]">
              {completedDocsCount} of {totalDocs} guides
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#787875]">Modules completed</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#111111]">
              {completedModulesCount}
            </p>
            <p className="mt-0.5 text-[12px] text-[#787875]">
              out of {LEARNING_MODULES.length} tracks
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#787875]">Pending assessments</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#111111]">
              {pendingAssessmentsCount}
            </p>
            <p className="mt-0.5 text-[12px] text-[#787875]">
              {quizAttempts.length} submitted
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#787875]">Average score</p>
            <p className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#111111]">
              {avgScore !== null ? `${avgScore}%` : '—'}
            </p>
            <p className="mt-0.5 text-[12px] text-[#787875]">
              {avgScore !== null ? (avgScore >= 75 ? 'On track (75%+)' : 'Below threshold') : 'No attempts yet'}
            </p>
          </div>
        </div>

        <CurriculumStrip
          completedPaths={completedPaths}
          activeModuleId={continueModule?.id || null}
        />
      </section>

      {/* Centered GitBook-style numbered blocks — NO IMAGES, pure typography */}
      <section>
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">Curriculum</p>
          <h3 className="mt-2.5 text-[30px] font-semibold leading-[1.18] tracking-[-0.025em] text-[#111111] sm:text-[36px]">
            Structured learning tracks
          </h3>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#525252]">
            Read through each chapter at your own pace, run the commands locally, and verify what you learned with short timed checks.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {modulesWithProgress.slice(0, 6).map((mod) => (
            <Link
              key={mod.id}
              to={`/docs?module=${mod.id}`}
              className="gb-card gb-card-hover flex min-h-[240px] flex-col justify-between p-7"
            >
              <div className="flex items-center justify-between">
                <span className="tabular-nums text-[13px] font-semibold text-[#D95D24]">
                  {mod.number}
                </span>
                <span className="tabular-nums text-[12px] text-[#787875]">
                  {mod.done}/{mod.docCount} docs
                </span>
              </div>

              <div className="pt-12">
                <h4 className="text-[19px] font-semibold tracking-[-0.015em] text-[#111111]">
                  {mod.title}
                </h4>
                <p className="mt-2 text-[14px] leading-[1.58] text-[#525252]">
                  {mod.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/paths"
            className="inline-flex h-9 items-center rounded-full bg-[#F4F4F2] px-5 text-[13px] font-medium text-[#111111] transition hover:bg-[#EAEAE6]"
          >
            View all {LEARNING_MODULES.length} modules
          </Link>
        </div>
      </section>

      {/* Text-first Activity & Upcoming Assessments split */}
      <section className="grid grid-cols-1 gap-12 border-t border-[#EFEFEC] pt-14 lg:grid-cols-2">
        <div className="space-y-10">
          <div>
            <p className="eyebrow">This week</p>
            <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#111111]">
              Learning activity
            </h3>
            <div className="mt-5">
              <WeeklyActivityChart activityLog={activityLog} />
            </div>
          </div>

          <div>
            <p className="eyebrow">History</p>
            <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#111111]">
              Recent updates
            </h3>

            {activityLog.length > 0 || recentlyViewed.length > 0 ? (
              <ul className="mt-4 divide-y divide-[#EFEFEC] border-t border-[#EFEFEC]">
                {activityLog.length > 0
                  ? activityLog.slice(0, 5).map((entry) => (
                      <li key={entry.id} className="flex items-baseline justify-between gap-4 py-3.5">
                        <p className="min-w-0 truncate text-[14px] text-[#525252]">
                          <span className="font-medium text-[#111111]">
                            {ACTIVITY_VERB[entry.type] || 'Updated'}
                          </span>{' '}
                          {entry.title}
                        </p>
                        <span className="shrink-0 tabular-nums text-[12px] text-[#787875]">
                          {formatRelativeTime(entry.timestamp)}
                        </span>
                      </li>
                    ))
                  : recentlyViewed.slice(0, 5).map((item) => (
                      <li key={item.path} className="flex items-baseline justify-between gap-4 py-3.5">
                        <Link
                          to={`/docs?module=${encodeURIComponent(item.moduleId)}&file=${encodeURIComponent(item.path)}`}
                          className="min-w-0 truncate text-[14px] font-medium text-[#111111] hover:text-[#D95D24]"
                        >
                          {item.title}
                        </Link>
                        <span className="shrink-0 tabular-nums text-[12px] text-[#787875]">
                          {formatRelativeTime(item.viewedAt)}
                        </span>
                      </li>
                    ))}
              </ul>
            ) : (
              <p className="mt-4 border-t border-[#EFEFEC] pt-4 text-[14px] text-[#787875]">
                Completed chapters, saved guides, and quiz scores appear here as you study.
              </p>
            )}
          </div>
        </div>

        <div>
          <p className="eyebrow">Practice</p>
          <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#111111]">
            Upcoming assessments
          </h3>
          <p className="mt-2 text-[14px] text-[#525252]">
            Timed multiple-choice checks to reinforce each topic before moving on.
          </p>

          {upcomingAssessments.length > 0 ? (
            <div className="mt-6 space-y-3">
              {upcomingAssessments.map((quiz, idx) => {
                const meta = getAssessmentMeta(quiz)
                const mod = LEARNING_MODULES.find((m) => m.id === quiz.moduleId)
                return (
                  <Link
                    key={quiz.id}
                    to={`/assessments?module=${quiz.moduleId}&quiz=${quiz.id}`}
                    className="gb-card gb-card-hover block p-5"
                  >
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="tabular-nums font-semibold text-[#D95D24]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="tabular-nums text-[#787875]">
                        {meta.questionCount} questions · {meta.estimatedMinutes} min
                      </span>
                    </div>
                    <h4 className="mt-3 text-[16px] font-semibold text-[#111111]">
                      {quiz.title}
                    </h4>
                    <p className="mt-1 text-[13px] text-[#525252]">
                      {mod ? `${mod.number} ${mod.title}` : quiz.moduleId} · {meta.difficulty}
                    </p>
                  </Link>
                )
              })}
            </div>
          ) : (
            <p className="mt-6 border-t border-[#EFEFEC] pt-4 text-[14px] text-[#787875]">
              All core assessments attempted.
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
