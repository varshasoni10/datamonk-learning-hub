import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import AiQuizGenerator from '../components/AiQuizGenerator.jsx'
import { LEARNING_MODULES } from '../data/curriculumData.js'
import { getAssessmentMeta } from '../utils/assessmentMeta.js'

// GitBook-styled Custom Quizzes workspace.
export default function MyQuizzesPage({
  globalSearch = '',
  aiQuizzes = [],
  quizAttempts = [],
  onSaveAiQuiz,
  onDeleteAiQuiz,
}) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const openAiParam = searchParams.get('ai') === '1'
  const moduleParam = searchParams.get('module') || '01_foundation'
  const fileParam = searchParams.get('file') || ''

  const [showGenerator, setShowGenerator] = useState(openAiParam || aiQuizzes.length === 0)

  useEffect(() => {
    if (openAiParam) setShowGenerator(true)
  }, [openAiParam])

  const filtered = useMemo(() => {
    const query = globalSearch.trim().toLowerCase()
    if (!query) return aiQuizzes
    return aiQuizzes.filter(
      (q) =>
        q.title.toLowerCase().includes(query) ||
        q.topicLabel.toLowerCase().includes(query) ||
        q.description.toLowerCase().includes(query),
    )
  }, [aiQuizzes, globalSearch])

  const getModuleInfo = (id) => LEARNING_MODULES.find((m) => m.id === id) || null

  const getQuizStats = (quizId) => {
    const attempts = quizAttempts.filter((a) => a.quizId === quizId)
    if (attempts.length === 0) return { bestAttempt: null, attemptCount: 0 }
    const bestAttempt = attempts.reduce((best, curr) =>
      curr.percent > best.percent ? curr : best,
    )
    return { bestAttempt, attemptCount: attempts.length }
  }

  const handleGenerated = (quiz) => {
    onSaveAiQuiz(quiz)
    navigate(`/assessments?module=${encodeURIComponent(quiz.moduleId)}&quiz=${encodeURIComponent(quiz.id)}`)
  }

  const handleStart = (quiz) => {
    navigate(`/assessments?module=${encodeURIComponent(quiz.moduleId)}&quiz=${encodeURIComponent(quiz.id)}`)
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="eyebrow">Custom quizzes</p>
          <h2 className="mt-3 text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[42px]">
            Practice any chapter
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-[#525252]">
            Generate tailored question sets from the documentation and revisit them whenever you want.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowGenerator((prev) => !prev)}
          className="inline-flex h-10 shrink-0 items-center self-start rounded-full bg-[#111111] px-5 text-[13.5px] font-medium text-white transition hover:bg-[#2A2A2A] sm:self-auto"
        >
          {showGenerator ? 'Hide builder' : 'New quiz'}
        </button>
      </div>

      {showGenerator && (
        <AiQuizGenerator
          initialModuleId={moduleParam}
          initialFilePath={fileParam}
          onQuizGenerated={handleGenerated}
        />
      )}

      <section>
        <p className="eyebrow">Saved ({filtered.length})</p>
        {filtered.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((quiz, idx) => {
              const mod = getModuleInfo(quiz.moduleId)
              const meta = getAssessmentMeta(quiz)
              const { bestAttempt, attemptCount } = getQuizStats(quiz.id)
              const bestPct = bestAttempt
                ? Math.round((bestAttempt.score / bestAttempt.total) * 100)
                : null

              return (
                <article key={quiz.id} className="gb-card flex min-h-[230px] flex-col justify-between p-7">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="tabular-nums font-semibold text-[#D95D24]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="tabular-nums text-[#787875]">
                      {bestPct !== null ? `Best ${bestPct}% (${attemptCount})` : meta.difficulty}
                    </span>
                  </div>

                  <div className="pt-8">
                    <p className="text-[12px] text-[#787875]">
                      {mod ? `${mod.number} ${mod.title}` : quiz.moduleId} · {meta.questionCount} Qs
                    </p>
                    <h3 className="mt-1 text-[18px] font-semibold tracking-[-0.015em] text-[#111111]">
                      {quiz.title}
                    </h3>
                    <div className="mt-5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStart(quiz)}
                        className="inline-flex h-8.5 items-center rounded-full bg-[#111111] px-4 text-[12.5px] font-medium text-white hover:bg-[#2A2A2A]"
                      >
                        {bestPct !== null ? 'Retake' : 'Start'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAiQuiz(quiz.id)}
                        className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full bg-white text-[#787875] ring-1 ring-[#E5E5E0] hover:text-[#B91C1C]"
                        title="Delete quiz"
                        aria-label="Delete quiz"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <p className="mt-4 text-[14px] text-[#787875]">
            No saved quizzes yet. Pick a chapter above to create your first custom set.
          </p>
        )}
      </section>
    </div>
  )
}
