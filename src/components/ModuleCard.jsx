import { Link } from 'react-router-dom'
import { ArrowRight, Clock, FileText } from 'lucide-react'
import { getModuleTheme } from '../utils/themePalette.js'

// Distinctive editorial module card with curated earthy top accent band,
// subtle tactile dot-grid texture, Newsreader display heading, and smooth micro-interactions.
export default function ModuleCard({ module }) {
  const theme = getModuleTheme(module.id)
  const progressPercent =
    module.docCount > 0 ? Math.round((module.completedCount / module.docCount) * 100) : 0
  const isComplete = progressPercent === 100

  return (
    <article className="paper-card paper-card-hover group flex h-full flex-col overflow-hidden rounded-xl">
      {/* Tonal earthy header band with subtle spine & dot texture */}
      <div
        className="subtle-dot-light relative flex items-center justify-between border-b border-[#ECE9E1] px-5 py-3.5"
        style={{ backgroundColor: theme.softBg }}
      >
        <span
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{ backgroundColor: theme.spine }}
          aria-hidden="true"
        />

        <div className="flex items-center gap-2">
          <span
            className="font-mono tabular-nums inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold text-white"
            style={{ backgroundColor: theme.spine }}
          >
            M{module.number}
          </span>
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.06em]"
            style={{ color: theme.text }}
          >
            {theme.tag}
          </span>
        </div>

        <span className="text-[11.5px] font-medium text-[#5C6661]">
          {module.category}
        </span>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[21px] font-medium leading-snug tracking-[-0.015em] text-[#17211D] transition-colors group-hover:text-[#16302B]">
          {module.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#5C6661]">
          {module.description}
        </p>

        {/* Topic chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {module.topics.slice(0, 4).map((topic) => (
            <span
              key={topic}
              className="rounded-md border border-[#E4E1D8] bg-[#F9F8F5] px-2 py-0.5 text-[11px] font-medium text-[#4A5550]"
            >
              {topic}
            </span>
          ))}
          {module.topics.length > 4 && (
            <span className="px-1 py-0.5 font-mono text-[11px] text-[#8A918D]">
              +{module.topics.length - 4}
            </span>
          )}
        </div>

        {/* Progress + Actions pinned to bottom */}
        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between text-[12px] text-[#5C6661]">
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[11.5px]">
              <FileText className="h-3.5 w-3.5 text-[#8A918D]" />
              {module.completedCount}/{module.docCount} docs
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[11.5px]">
              <Clock className="h-3.5 w-3.5 text-[#8A918D]" />
              {module.estimatedHours}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EEECE5]">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: isComplete ? '#16A34A' : theme.spine,
                }}
              />
            </div>
            <span className="font-mono tabular-nums text-[11px] font-medium text-[#5C6661]">
              {progressPercent}%
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#F0EDE6] pt-4">
            <Link
              to={`/docs?module=${module.id}`}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#16302B] px-3.5 text-[12.5px] font-medium text-[#F6F5F1] transition hover:bg-[#21443D]"
            >
              Read module
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to={`/assessments?module=${module.id}`}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#DDD9CE] bg-white px-3.5 text-[12.5px] font-medium text-[#17211D] transition hover:border-[#C8C3B3] hover:bg-[#F9F8F5]"
            >
              Assess
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
