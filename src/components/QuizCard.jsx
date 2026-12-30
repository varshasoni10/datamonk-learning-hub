import { ArrowRightIcon, CheckCircleIcon, HelpCircleIcon } from './Icons.jsx'

// Reusable card displaying one quiz set, its question count, and best score.
export default function QuizCard({ quiz, moduleInfo, bestAttempt, attemptCount, onStart, onDelete }) {
  const bestPercent = bestAttempt ? Math.round((bestAttempt.score / bestAttempt.total) * 100) : null

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-100">
            {moduleInfo ? `Module ${moduleInfo.number}` : quiz.moduleId}
          </span>
          {quiz.isAiGenerated && (
            <span className="inline-flex items-center rounded-lg bg-violet-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-violet-700 ring-1 ring-violet-200/70">
              AI
            </span>
          )}
        </div>
        {bestPercent !== null ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              bestPercent >= 75
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
            }`}
          >
            <CheckCircleIcon className="h-3 w-3" />
            Best: {bestPercent}%
          </span>
        ) : (
          <span className="text-[11px] font-medium text-slate-400">Not attempted</span>
        )}
      </div>

      <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-900">
        {quiz.title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
        {quiz.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <HelpCircleIcon className="h-3.5 w-3.5 text-slate-400" />
          {quiz.questions.length} questions
        </span>
        {attemptCount > 0 && (
          <span className="text-slate-400">
            · {attemptCount} {attemptCount === 1 ? 'attempt' : 'attempts'}
          </span>
        )}
      </div>

      <div className="mt-auto flex items-center gap-2 pt-5">
        <button
          type="button"
          onClick={() => onStart(quiz)}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            bestPercent !== null
              ? 'bg-slate-900 text-white hover:bg-indigo-600'
              : 'bg-indigo-600 text-white hover:bg-indigo-500'
          }`}
        >
          {bestPercent !== null ? 'Retake Quiz' : 'Start Quiz'}
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(quiz.id)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            title="Delete AI quiz"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  )
}
