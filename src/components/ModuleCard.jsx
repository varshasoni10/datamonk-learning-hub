import { Link } from 'react-router-dom'
import { ArrowRightIcon, ClockIcon, FileTextIcon } from './Icons.jsx'

// Visual style map for each module accent color.
const ACCENT_STYLES = {
  indigo: { badge: 'bg-indigo-50 text-indigo-700 ring-indigo-200/70', bar: 'bg-indigo-500' },
  emerald: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70', bar: 'bg-emerald-500' },
  sky: { badge: 'bg-sky-50 text-sky-700 ring-sky-200/70', bar: 'bg-sky-500' },
  violet: { badge: 'bg-violet-50 text-violet-700 ring-violet-200/70', bar: 'bg-violet-500' },
  rose: { badge: 'bg-rose-50 text-rose-700 ring-rose-200/70', bar: 'bg-rose-500' },
  amber: { badge: 'bg-amber-50 text-amber-700 ring-amber-200/70', bar: 'bg-amber-500' },
  cyan: { badge: 'bg-cyan-50 text-cyan-700 ring-cyan-200/70', bar: 'bg-cyan-500' },
  teal: { badge: 'bg-teal-50 text-teal-700 ring-teal-200/70', bar: 'bg-teal-500' },
  slate: { badge: 'bg-slate-100 text-slate-700 ring-slate-200', bar: 'bg-slate-500' },
}

// Reusable card representing one learning module from curriculum2.
export default function ModuleCard({ module }) {
  const accent = ACCENT_STYLES[module.accent] || ACCENT_STYLES.indigo
  const progressPercent =
    module.docCount > 0 ? Math.round((module.completedCount / module.docCount) * 100) : 0

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      {/* Top row: module number badge and category label */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${accent.badge}`}
        >
          Module {module.number}
        </span>
        <span className="text-xs font-medium text-slate-400">{module.category}</span>
      </div>

      {/* Title & summary */}
      <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900 group-hover:text-indigo-700 transition-colors">
        {module.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
        {module.description}
      </p>

      {/* Topic pills */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {module.topics.slice(0, 4).map((topic) => (
          <span
            key={topic}
            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
          >
            {topic}
          </span>
        ))}
        {module.topics.length > 4 && (
          <span className="rounded-md bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-400">
            +{module.topics.length - 4} more
          </span>
        )}
      </div>

      {/* Bottom section pinned to the bottom of the card */}
      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <FileTextIcon className="h-3.5 w-3.5 text-slate-400" />
            {module.docCount} {module.docCount === 1 ? 'doc' : 'docs'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon className="h-3.5 w-3.5 text-slate-400" />
            {module.estimatedHours}
          </span>
        </div>

        {/* Starter progress bar */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-500">
            <span>Progress</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <Link
          to={`/docs?module=${module.id}`}
          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
        >
          Open Module
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}
