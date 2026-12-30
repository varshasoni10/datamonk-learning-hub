import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AiQuizGenerator from '../components/AiQuizGenerator.jsx'
import QuizCard from '../components/QuizCard.jsx'
import QuizRunner from '../components/QuizRunner.jsx'
import { QUIZZES } from '../data/quizData.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'

// Quizzes page supporting both built-in MCQ quizzes and AI-generated quizzes
// created directly from any real curriculum2 Markdown lesson.
export default function QuizzesPage({
  globalSearch = '',
  quizAttempts = [],
  aiQuizzes = [],
  onRecordAttempt,
  onSaveAiQuiz,
  onDeleteAiQuiz,
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const moduleParam = searchParams.get('module') || 'All'
  const fileParam = searchParams.get('file') || ''
  const quizParam = searchParams.get('quiz')
  const openAiParam = searchParams.get('ai') === '1'

  const [showGenerator, setShowGenerator] = useState(openAiParam)

  useEffect(() => {
    if (openAiParam) setShowGenerator(true)
  }, [openAiParam])

  const allQuizzes = useMemo(() => [...aiQuizzes, ...QUIZZES], [aiQuizzes])
  const activeQuiz = quizParam ? allQuizzes.find((q) => q.id === quizParam) || null : null

  const filteredQuizzes = useMemo(() => {
    const query = globalSearch.trim().toLowerCase()
    return QUIZZES.filter((q) => {
      const matchesModule = moduleParam === 'All' || q.moduleId === moduleParam
      if (!matchesModule) return false
      if (!query) return true
      return (
        q.title.toLowerCase().includes(query) ||
        q.description.toLowerCase().includes(query) ||
        q.topicLabel.toLowerCase().includes(query)
      )
    })
  }, [moduleParam, globalSearch])

  const filteredAiQuizzes = useMemo(() => {
    const query = globalSearch.trim().toLowerCase()
    return aiQuizzes.filter((q) => {
      const matchesModule = moduleParam === 'All' || q.moduleId === moduleParam
      if (!matchesModule) return false
      if (!query) return true
      return (
        q.title.toLowerCase().includes(query) ||
        q.description.toLowerCase().includes(query) ||
        q.topicLabel.toLowerCase().includes(query)
      )
    })
  }, [aiQuizzes, moduleParam, globalSearch])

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

  const handleQuizGenerated = (newQuiz) => {
    onSaveAiQuiz(newQuiz)
    setShowGenerator(false)
    setSearchParams({ module: newQuiz.moduleId, quiz: newQuiz.id })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const backToList = () => {
    if (moduleParam !== 'All') {
      setSearchParams({ module: moduleParam })
    } else {
      setSearchParams({})
    }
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

  const totalUniquePassed = new Set(
    quizAttempts.filter((a) => a.percent >= 75).map((a) => a.quizId),
  ).size

  return (
    <div className="space-y-6">
      {/* Header banner with AI Generator CTA */}
      <section className="flex flex-col gap-4 rounded-2xl bg-slate-900 px-6 py-5 text-white shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Practice MCQ Quizzes
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Attempt built-in module quizzes or use AI to generate 5–20 fresh questions from any of the 179 lessons.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-nowrap">
          <button
            type="button"
            onClick={() => setShowGenerator((prev) => !prev)}
            className="whitespace-nowrap rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400 sm:text-sm"
          >
            {showGenerator ? 'Hide AI Generator' : '+ Generate Quiz with AI'}
          </button>

          <div className="whitespace-nowrap rounded-xl bg-white/10 px-4 py-2 text-center ring-1 ring-white/10">
            <p className="text-base font-semibold">{allQuizzes.length}</p>
            <p className="text-[11px] text-slate-300">Total Quizzes</p>
          </div>
          <div className="whitespace-nowrap rounded-xl bg-white/10 px-4 py-2 text-center ring-1 ring-white/10">
            <p className="text-base font-semibold">{totalUniquePassed}</p>
            <p className="text-[11px] text-slate-300">Passed (75%+)</p>
          </div>
        </div>
      </section>

      {/* AI Quiz Generator Panel */}
      {showGenerator && (
        <AiQuizGenerator
          initialModuleId={moduleParam !== 'All' ? moduleParam : '01_foundation'}
          initialFilePath={fileParam}
          onQuizGenerated={handleQuizGenerated}
        />
      )}

      {/* Module filter chips */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSearchParams({})}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            moduleParam === 'All'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
          }`}
        >
          All Modules ({allQuizzes.length})
        </button>
        {LEARNING_MODULES.map((mod) => {
          const active = moduleParam === mod.id
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setSearchParams({ module: mod.id })}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {mod.number}. {mod.title}
            </button>
          )
        })}
      </div>

      {/* Saved AI-generated quizzes section */}
      {filteredAiQuizzes.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              My AI-Generated Quizzes ({filteredAiQuizzes.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredAiQuizzes.map((quiz) => {
              const { bestAttempt, attemptCount } = getQuizStats(quiz.id)
              return (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  moduleInfo={getModuleInfo(quiz.moduleId)}
                  bestAttempt={bestAttempt}
                  attemptCount={attemptCount}
                  onStart={startQuiz}
                  onDelete={onDeleteAiQuiz}
                />
              )
            })}
          </div>
        </section>
      )}

      {/* Built-in module quizzes */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900">
          Built-in Module Quizzes ({filteredQuizzes.length})
        </h3>
        {filteredQuizzes.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredQuizzes.map((quiz) => {
              const { bestAttempt, attemptCount } = getQuizStats(quiz.id)
              return (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  moduleInfo={getModuleInfo(quiz.moduleId)}
                  bestAttempt={bestAttempt}
                  attemptCount={attemptCount}
                  onStart={startQuiz}
                />
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No quizzes match your current filter
            </p>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Show All Quizzes
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
