import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { formatClock, getAssessmentMeta } from '../utils/assessmentMeta.js'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

// Calm, GitBook-styled single-question examination view.
export default function QuizRunner({ quiz, moduleInfo, onBack, onComplete }) {
  const meta = useMemo(() => getAssessmentMeta(quiz), [quiz])
  const totalQuestions = quiz.questions.length

  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [secondsLeft, setSecondsLeft] = useState(meta.timeLimitSeconds)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const hasSubmittedRef = useRef(false)

  const finalizeSubmission = useCallback(
    (wasTimeout = false) => {
      if (hasSubmittedRef.current) return
      hasSubmittedRef.current = true
      const finalScore = quiz.questions.reduce(
        (sum, q) => sum + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
        0,
      )
      setSubmitted(true)
      setShowConfirm(false)
      setTimedOut(wasTimeout)
      onComplete({
        quizId: quiz.id,
        quizTitle: quiz.title,
        moduleId: quiz.moduleId,
        score: finalScore,
        total: totalQuestions,
        percent: Math.round((finalScore / totalQuestions) * 100),
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [quiz, selectedAnswers, totalQuestions, onComplete],
  )

  useEffect(() => {
    if (submitted) return
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          finalizeSubmission(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [submitted, finalizeSubmission])

  const answeredCount = Object.keys(selectedAnswers).length
  const unansweredCount = totalQuestions - answeredCount
  const currentQuestion = quiz.questions[currentIndex]

  const handleSelect = (questionId, optionIdx) => {
    if (submitted) return
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }))
  }

  const handleRetake = () => {
    hasSubmittedRef.current = false
    setCurrentIndex(0)
    setSelectedAnswers({})
    setSecondsLeft(meta.timeLimitSeconds)
    setShowConfirm(false)
    setSubmitted(false)
    setTimedOut(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (submitted) {
    const score = quiz.questions.reduce(
      (sum, q) => sum + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
      0,
    )
    const incorrectCount = totalQuestions - score
    const percent = Math.round((score / totalQuestions) * 100)
    const passed = percent >= 75
    const weakQuestions = quiz.questions.filter(
      (q) => selectedAnswers[q.id] !== q.correctIndex,
    )

    return (
      <div className="mx-auto max-w-3xl space-y-10">
        <section>
          <p className="eyebrow">
            {passed ? 'Passed' : 'Needs review'}
            {timedOut ? ' · Time expired' : ''}
          </p>
          <h2 className="mt-2.5 text-[34px] font-semibold leading-tight tracking-[-0.03em] text-[#111111]">
            {score} of {totalQuestions} correct ({percent}%)
          </h2>
          <p className="mt-2 text-[15px] text-[#525252]">
            {quiz.title} · {incorrectCount} incorrect
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex h-9.5 items-center rounded-full bg-[#111111] px-5 text-[13px] font-medium text-white hover:bg-[#2A2A2A]"
            >
              Retake assessment
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-9.5 items-center rounded-full bg-[#F4F4F2] px-5 text-[13px] font-medium text-[#111111] hover:bg-[#EAEAE6]"
            >
              All assessments
            </button>
          </div>
        </section>

        {weakQuestions.length > 0 && (
          <section className="gb-card p-6">
            <p className="eyebrow">Areas to review</p>
            <ul className="mt-3 space-y-2.5">
              {weakQuestions.map((q) => (
                <li key={q.id} className="text-[14px] text-[#525252]">
                  <span className="font-medium text-[#111111]">{q.question}</span>{' '}
                  <span className="text-[#D95D24]">→ {q.options[q.correctIndex]}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="space-y-4">
          <p className="eyebrow">Answer review</p>
          {quiz.questions.map((q, idx) => {
            const picked = selectedAnswers[q.id]
            const isCorrect = picked === q.correctIndex
            return (
              <div key={q.id} className="gb-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[15px] font-semibold text-[#111111]">
                    <span className="tabular-nums mr-2 text-[#D95D24]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {q.question}
                  </p>
                  <span
                    className={`shrink-0 text-[12px] font-semibold ${
                      isCorrect ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {isCorrect ? 'Correct' : picked === undefined ? 'Skipped' : 'Incorrect'}
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx
                    const isRight = optIdx === q.correctIndex
                    let style = 'bg-white border-[#ECECE8] text-[#525252]'
                    if (isRight) style = 'bg-[#F0FDF4] border-[#86EFAC] text-[#14532D]'
                    else if (isPicked && !isRight) style = 'bg-[#FEF2F2] border-[#FCA5A5] text-[#7F1D1D]'
                    return (
                      <div
                        key={opt}
                        className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-[13.5px] ${style}`}
                      >
                        <span className="w-4 font-semibold">{OPTION_LETTERS[optIdx]}</span>
                        <span className="flex-1">{opt}</span>
                      </div>
                    )
                  })}
                </div>

                <p className="mt-4 text-[13.5px] leading-relaxed text-[#525252]">
                  <span className="font-semibold text-[#111111]">Explanation: </span>
                  {q.explanation}
                </p>
              </div>
            )
          })}
        </section>
      </div>
    )
  }

  const timerUrgent = secondsLeft <= 60
  const progressPct = Math.round(((currentIndex + 1) / totalQuestions) * 100)

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 border-b border-[#EFEFEC] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="text-[12.5px] font-medium text-[#787875] hover:text-[#111111]"
          >
            ← Assessments
          </button>
          <p className="eyebrow mt-3">
            {moduleInfo ? `${moduleInfo.number} · ${moduleInfo.title}` : quiz.topicLabel}
          </p>
          <h2 className="mt-1 text-[28px] font-semibold tracking-[-0.025em] text-[#111111]">
            {quiz.title}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span
            className={`tabular-nums inline-flex h-9 items-center rounded-full px-4 font-mono text-[13px] font-medium ${
              timerUrgent
                ? 'bg-[#FDF2EC] text-[#D95D24]'
                : 'bg-[#F4F4F2] text-[#111111]'
            }`}
          >
            {formatClock(secondsLeft)}
          </span>
          <button
            type="button"
            onClick={() => setShowConfirm(true)}
            className="inline-flex h-9 items-center rounded-full bg-[#111111] px-4 text-[13px] font-medium text-white hover:bg-[#2A2A2A]"
          >
            Submit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_220px]">
        <section className="gb-card p-7">
          <div className="flex items-center justify-between text-[12px] font-medium tabular-nums">
            <span className="text-[#D95D24]">
              Question {String(currentIndex + 1).padStart(2, '0')} / {String(totalQuestions).padStart(2, '0')}
            </span>
            <span className="text-[#787875]">{answeredCount} answered</span>
          </div>

          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#E6E6E1]">
            <div
              className="h-full rounded-full bg-[#D95D24] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <h3 className="mt-7 text-[21px] font-semibold leading-snug tracking-[-0.015em] text-[#111111]">
            {currentQuestion.question}
          </h3>

          <div className="mt-6 space-y-2.5">
            {currentQuestion.options.map((opt, optIdx) => {
              const selected = selectedAnswers[currentQuestion.id] === optIdx
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelect(currentQuestion.id, optIdx)}
                  className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left text-[14.5px] transition ${
                    selected
                      ? 'border-[#D95D24] bg-[#FDF2EC] text-[#111111]'
                      : 'border-[#ECECE8] bg-white text-[#3F3F3D] hover:border-[#D4D4CE]'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-semibold ${
                      selected ? 'bg-[#D95D24] text-white' : 'bg-[#F4F4F2] text-[#525252]'
                    }`}
                  >
                    {OPTION_LETTERS[optIdx]}
                  </span>
                  <span className="flex-1 leading-snug">{opt}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#ECECE8] pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className={`inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium transition ${
                currentIndex === 0
                  ? 'cursor-not-allowed text-[#B5B5AE]'
                  : 'bg-[#F4F4F2] text-[#111111] hover:bg-[#EAEAE6]'
              }`}
            >
              Previous
            </button>

            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                className="inline-flex h-9 items-center rounded-full bg-[#111111] px-5 text-[13px] font-medium text-white hover:bg-[#2A2A2A]"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowConfirm(true)}
                className="inline-flex h-9 items-center rounded-full bg-[#111111] px-5 text-[13px] font-medium text-white hover:bg-[#2A2A2A]"
              >
                Review & submit
              </button>
            )}
          </div>
        </section>

        <aside className="h-fit lg:sticky lg:top-20">
          <p className="eyebrow">Navigator</p>
          <p className="mt-1 tabular-nums text-[12px] text-[#787875]">
            {answeredCount} of {totalQuestions} answered
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {quiz.questions.map((q, idx) => {
              const isCurrent = idx === currentIndex
              const isAnswered = selectedAnswers[q.id] !== undefined
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`tabular-nums flex h-9 items-center justify-center rounded-full text-[12px] font-semibold transition ${
                    isCurrent
                      ? 'bg-[#111111] text-white'
                      : isAnswered
                      ? 'bg-[#FDF2EC] text-[#D95D24]'
                      : 'bg-[#F4F4F2] text-[#787875] hover:bg-[#EAEAE6]'
                  }`}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>
        </aside>
      </div>

      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#ECECE8] bg-white p-7">
            <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#111111]">
              Submit assessment?
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#525252]">
              {unansweredCount > 0
                ? `${unansweredCount} unanswered ${
                    unansweredCount === 1 ? 'question' : 'questions'
                  } will be marked incorrect.`
                : `All ${totalQuestions} questions are answered. Submit to view your score and explanations.`}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="h-9 rounded-full bg-[#F4F4F2] px-4 text-[13px] font-medium text-[#111111] hover:bg-[#EAEAE6]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => finalizeSubmission(false)}
                className="h-9 rounded-full bg-[#111111] px-4 text-[13px] font-medium text-white hover:bg-[#2A2A2A]"
              >
                Confirm submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
