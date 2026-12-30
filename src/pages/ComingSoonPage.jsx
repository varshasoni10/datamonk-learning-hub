import { Link, useSearchParams } from 'react-router-dom'
import { LEARNING_MODULES } from '../data/curriculumData.js'

// Clean placeholder page for features scheduled for upcoming milestones
// (Markdown Documentation Reader, MCQ Quiz Engine, and Progress Dashboard).
export default function ComingSoonPage({ title, description, milestoneLabel, highlights = [] }) {
  const [searchParams] = useSearchParams()
  const moduleId = searchParams.get('module')
  const fileParam = searchParams.get('file')
  const selectedModule = LEARNING_MODULES.find((m) => m.id === moduleId)

  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xs">
      <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-100">
        {milestoneLabel}
      </span>

      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>

      {(selectedModule || fileParam) && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Selected Target
          </p>
          {selectedModule ? (
            <p className="mt-1 font-medium text-slate-900">
              Module {selectedModule.number}: {selectedModule.title}{' '}
              <span className="font-normal text-slate-500">
                ({selectedModule.repoPath} · {selectedModule.docCount} docs)
              </span>
            </p>
          ) : (
            <p className="mt-1 font-medium text-slate-900">
              curriculum2/{fileParam}
            </p>
          )}
        </div>
      )}

      {highlights.length > 0 && (
        <ul className="mt-5 space-y-2">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-7 flex flex-wrap gap-3">
        <Link
          to="/"
          className="inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600"
        >
          Back to Dashboard
        </Link>
      </div>
    </section>
  )
}
