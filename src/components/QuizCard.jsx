import { ArrowRight, Clock, HelpCircle, Trash2 } from 'lucide-react'
import { getAssessmentMeta } from '../utils/assessmentMeta.js'
import { getModuleTheme } from '../utils/themePalette.js'

// Tactile paper quiz card used in Custom Quizzes.
export default function QuizCard({ quiz, moduleInfo, bestAttempt, attemptCount, onStart, onDelete }) {
  const meta = getAssessmentMeta(quiz)
  const theme = getModuleTheme(quiz.moduleId)
  const bestPercent = bestAttempt ? Math.round((bestAttempt.score / bestAttempt.total) * 100) : null

  return (
    <article className="paper-card paper-card-hover flex h-full flex-col overflow-hidden rounded-xl">
      <div
        className="flex items-center justify-between border-b border-[#ECE9E1] px-4 py-2.5"
        style={{ backgroundColor: theme.softBg }}
      >
        <span className="font-mono text-[11px] font-semibold" style={{ color: theme.text }}>
          {moduleInfo ? `M${moduleInfo.number}` : quiz.moduleId} · {meta.difficulty}
        </span>

        {bestPercent === null ? (
          <span className="text-[11px] font-medium text-[#7A847F]">Not started</span>
        ) : bestPercent >= 75 ? (
          <span className="font-mono tabular-nums rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#15803D] ring-1 ring-[#BBF7D0]">
            {bestPercent}%
          </span>
        ) : (
          <span className="font-mono tabular-nums rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309] ring-1 ring-[#FDE68A]">
            {bestPercent}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[19px] font-medium leading-snug text-[#17211D]">
          {quiz.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[#5C6661]">
          {quiz.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center gap-3 font-mono tabular-nums text-[11.5px] text-[#7A847F]">
            <span className="inline-flex items-center gap-1">
              <HelpCircle className="h-3.5 w-3.5" />
              {meta.questionCount} Qs
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {meta.estimatedMinutes}m
            </span>
            {attemptCount > 0 && <span>×{attemptCount}</span>}
          </div>

          <div className="mt-3.5 flex items-center gap-2 border-t border-[#F0EDE6] pt-3.5">
            <button
              type="button"
              onClick={() => onStart(quiz)}
              className={`inline-flex h-8.5 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-[12px] font-medium transition ${
                bestPercent !== null
                  ? 'border border-[#DDD9CE] bg-white text-[#17211D] hover:bg-[#F6F5F1]'
                  : 'bg-[#16302B] text-[#F6F5F1] hover:bg-[#21443D]'
              }`}
            >
              {bestPercent !== null ? 'Retake' : 'Start quiz'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(quiz.id)}
                className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-[#DDD9CE] text-[#5C6661] transition hover:border-[#F5C2C2] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                title="Delete quiz"
                aria-label="Delete quiz"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
