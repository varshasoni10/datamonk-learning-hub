import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import QuizRunner from '../components/QuizRunner.jsx'
import { QUIZZES } from '../data/quizData.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'
import { getAssessmentMeta } from '../utils/assessmentMeta.js'

// GitBook-inspired text-first Assessments page with numbered #F9FAFB blocks.
export default function AssessmentsPage({
  globalSearch = '',
  quizAttempts = [],
  onRecordAttempt,
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const moduleParam = searchParams.get('module') || 'All'
  const quizParam = searchParams.get('quiz')

  const activeQuiz = quizParam ? QUIZZES.find((q) => q.id === quizParam) || null : null

  const filteredQuizzes = useMemo(() => {
    const query = globalSearch.trim().toLowerCase()
    return QUIZZES.filter((q) => {
      if (moduleParam !== 'All' && q.moduleId !== moduleParam) return false
      if (!query) return true
      return (
        q.title.toLowerCase().includes(query) ||
        q.description.toLowerCase().includes(query) ||
        q.topicLabel.toLowerCase().includes(query)
      )
    })
  }, [moduleParam, globalSearch])

  const getModuleInfo = (moduleId) =>
    LEARNING_MODULES.find((m) => m.id === moduleId) || null

  const getQuizStats = (quizId) => {
    const attempts = quizAttempts.filter((a) => a.quizId === quizId)
    if (attempts.length === 0) return { bestAttempt: null, attemptCount: 0 }
    const bestAttempt = attempts.reduce((best, curr) =>
      curr.percent > best.percent ? curr : best,
    )
    return { bestAttempt, attemptCount: attempts.length }
  }

  const startQuiz = (quiz) => {
    setSearchParams({ module: quiz.moduleId, quiz: quiz.id })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const backToList = () => {
    if (moduleParam !== 'All') setSearchParams({ module: moduleParam })
    else setSearchParams({})
  }

  if (activeQuiz) {
    return (
      <QuizRunner
        quiz={activeQuiz}
        moduleInfo={getModuleInfo(activeQuiz.moduleId)}
        onBack={backToList}
        onComplete={onRecordAttempt}
      />
    )
  }

  const passedCount = new Set(
    quizAttempts
      .filter((a) => a.percent >= 75 && QUIZZES.some((q) => q.id === a.quizId))
      .map((a) => a.quizId),
  ).size

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="eyebrow">Assessments</p>
          <h2 className="mt-3 text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#1F2937] sm:text-[42px]">
            Check what you know
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-[#4B5563] tabular-nums">
            {passedCount} of {QUIZZES.length} passed so far. Short timed multiple-choice checks with full explanations after submission.
          </p>
        </div>
      </div>

      {/* Module pill filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSearchParams({})}
          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition ${
            moduleParam === 'All'
              ? 'bg-[#1F2937] text-white'
              : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB] hover:text-[#1F2937]'
          }`}
        >
          All ({QUIZZES.length})
        </button>
        {LEARNING_MODULES.map((mod) => (
          <button
            key={mod.id}
            type="button"
            onClick={() => setSearchParams({ module: mod.id })}
            className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium transition ${
              moduleParam === mod.id
                ? 'bg-[#1F2937] text-white'
                : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB] hover:text-[#1F2937]'
            }`}
          >
            {mod.number} {mod.title}
          </button>
        ))}
      </div>

      {filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredQuizzes.map((quiz, idx) => {
            const meta = getAssessmentMeta(quiz)
            const mod = getModuleInfo(quiz.moduleId)
            const { bestAttempt, attemptCount } = getQuizStats(quiz.id)
            const bestPct = bestAttempt
              ? Math.round((bestAttempt.score / bestAttempt.total) * 100)
              : null

            return (
              <article
                key={quiz.id}
                className="gb-card flex min-h-[265px] flex-col justify-between p-7"
              >
                <div className="flex items-center justify-between text-[12px]">
                  <span className="tabular-nums font-semibold text-[#111827]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="tabular-nums text-[#6B7280]">
                    {bestPct === null
                      ? meta.difficulty
                      : bestPct >= 75
                      ? `Passed · ${bestPct}%`
                      : `Review · ${bestPct}%`}
                  </span>
                </div>

                <div className="pt-10">
                  <p className="text-[12px] text-[#6B7280]">
                    {mod ? `${mod.number} ${mod.title}` : quiz.moduleId}
                  </p>
                  <h3 className="mt-1 text-[19px] font-semibold tracking-[-0.015em] text-[#1F2937]">
                    {quiz.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.58] text-[#4B5563]">
                    {quiz.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="tabular-nums text-[12px] text-[#6B7280]">
                      {meta.questionCount} Qs · {meta.estimatedMinutes} min
                      {attemptCount > 0 ? ` · ×${attemptCount}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => startQuiz(quiz)}
                      className={`inline-flex h-8.5 items-center rounded-full px-4 text-[12.5px] font-medium transition ${
                        bestPct !== null
                          ? 'bg-white text-[#1F2937] ring-1 ring-[#D1D5DB] hover:bg-[#F3F4F6]'
                          : 'bg-[#1F2937] text-white hover:bg-[#374151]'
                      }`}
                    >
                      {bestPct !== null ? 'Retake' : 'Start'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="gb-card p-10 text-center">
          <p className="text-[15px] font-medium text-[#1F2937]">No matching assessments</p>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="mt-4 rounded-full bg-[#1F2937] px-4 py-2 text-[13px] font-medium text-white"
          >
            Show all
          </button>
        </div>
      )}
    </div>
  )
}
