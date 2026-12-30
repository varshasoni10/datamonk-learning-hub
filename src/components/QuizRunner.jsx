import { useState } from 'react'
import { CheckCircleIcon, CloseIcon } from './Icons.jsx'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

// Interactive MCQ quiz runner supporting answer selection, submission,
// live score summary, correct/incorrect highlighting, and explanations.
export default function QuizRunner({ quiz, moduleInfo, onBack, onComplete }) {
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const totalQuestions = quiz.questions.length
  const answeredCount = Object.keys(selectedAnswers).length
  const allAnswered = answeredCount === totalQuestions

  const score = submitted
    ? quiz.questions.reduce(
        (sum, q) => sum + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
        0,
      )
    : 0
  const percent = submitted ? Math.round((score / totalQuestions) * 100) : 0

  const handleSelect = (questionId, optionIndex) => {
    if (submitted) return
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!allAnswered || submitted) return

    const finalScore = quiz.questions.reduce(
      (sum, q) => sum + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
      0,
    )
    setSubmitted(true)
    onComplete({
      quizId: quiz.id,
      quizTitle: quiz.title,
      moduleId: quiz.moduleId,
      score: finalScore,
      total: totalQuestions,
      percent: Math.round((finalScore / totalQuestions) * 100),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleRetake = () => {
    setSelectedAnswers({})
    setSubmitted(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Top quiz header */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            &larr; All Quizzes
          </button>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-100">
            {moduleInfo ? `Module ${moduleInfo.number}: ${moduleInfo.title}` : quiz.topicLabel}
          </span>
        </div>

        <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          {quiz.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{quiz.description}</p>

        {/* Answering progress bar */}
        {!submitted && (
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Answered {answeredCount} of {totalQuestions}</span>
              <span>{Math.round((answeredCount / totalQuestions) * 100)}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Results banner after submission */}
      {submitted && (
        <section
          aria-live="polite"
          className={`rounded-2xl border p-6 shadow-xs ${
            percent >= 75
              ? 'border-emerald-200 bg-emerald-50/80'
              : percent >= 50
              ? 'border-amber-200 bg-amber-50/80'
              : 'border-rose-200 bg-rose-50/80'
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Quiz Results
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900">
                {score} / {totalQuestions} correct ({percent}%)
              </h3>
              <p className="mt-1 text-sm text-slate-700">
                {percent >= 75
                  ? 'Great job! You have a strong grasp of this topic.'
                  : percent >= 50
                  ? 'Good start! Review the explanations below and try again.'
                  : 'Keep practicing! Read through each explanation and retake the quiz.'}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRetake}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
              >
                Retake Quiz
              </button>
              <button
                type="button"
                onClick={onBack}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Browse Quizzes
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Question cards */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {quiz.questions.map((q, qIdx) => {
          const picked = selectedAnswers[q.id]
          const isCorrect = submitted && picked === q.correctIndex

          return (
            <fieldset
              key={q.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
            >
              <legend className="sr-only">Question {qIdx + 1}</legend>
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold leading-relaxed text-slate-900 sm:text-[15px]">
                  <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                    {qIdx + 1}
                  </span>
                  {q.question}
                </p>

                {submitted && (
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isCorrect
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircleIcon className="h-3.5 w-3.5" />
                        Correct
                      </>
                    ) : (
                      <>
                        <CloseIcon className="h-3.5 w-3.5" />
                        Incorrect
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const selected = picked === optIdx
                  const correctOption = optIdx === q.correctIndex

                  let optionStyle =
                    'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40'

                  if (submitted) {
                    if (correctOption) {
                      optionStyle =
                        'border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                    } else if (selected && !correctOption) {
                      optionStyle =
                        'border-rose-400 bg-rose-50 text-rose-900 ring-1 ring-rose-200'
                    } else {
                      optionStyle = 'border-slate-100 bg-slate-50 text-slate-500'
                    }
                  } else if (selected) {
                    optionStyle =
                      'border-indigo-500 bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
                  }

                  return (
                    <label
                      key={opt}
                      className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm transition ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      } ${optionStyle}`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        value={optIdx}
                        checked={selected}
                        disabled={submitted}
                        onChange={() => handleSelect(q.id, optIdx)}
                        className="sr-only"
                      />
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                          submitted && correctOption
                            ? 'bg-emerald-600 text-white'
                            : submitted && selected && !correctOption
                            ? 'bg-rose-600 text-white'
                            : selected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="flex-1 leading-snug">{opt}</span>
                    </label>
                  )
                })}
              </div>

              {/* Explanation box revealed after submission */}
              {submitted && (
                <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs leading-relaxed text-slate-700">
                  <span className="font-semibold text-indigo-800">Explanation: </span>
                  {q.explanation}
                </div>
              )}
            </fieldset>
          )
        })}

        {/* Submit bar */}
        {!submitted && (
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row">
            <p className="text-xs text-slate-500">
              {allAnswered
                ? 'All questions answered! Ready to submit.'
                : `Select an answer for ${totalQuestions - answeredCount} more ${
                    totalQuestions - answeredCount === 1 ? 'question' : 'questions'
                  } to submit.`}
            </p>
            <button
              type="submit"
              disabled={!allAnswered}
              className={`w-full rounded-xl px-6 py-2.5 text-sm font-semibold transition sm:w-auto ${
                allAnswered
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                  : 'cursor-not-allowed bg-slate-200 text-slate-500'
              }`}
            >
              Submit Quiz
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
