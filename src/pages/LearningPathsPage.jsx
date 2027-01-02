import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import PathBadge from '../components/PathBadge.jsx'
import { CURRICULUM_DOCS } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'

// Faithfully modeled after https://www.theodinproject.com/paths:
// centered max-w-4xl column, featured horizontal Foundations card,
// centered line divider "Then choose a learning path:", and 2-column white path cards
// with 96px circular badges, PATH / guide count row, and dark slate Explore buttons.
export default function LearningPathsPage({
  searchQuery = '',
  onSearchChange,
  completedPaths = [],
}) {
  const modulesWithProgress = useMemo(() => {
    return LEARNING_MODULES.map((mod) => {
      const done = CURRICULUM_DOCS.filter(
        (d) => d.moduleId === mod.id && completedPaths.includes(d.path),
      ).length
      const pct = mod.docCount > 0 ? Math.round((done / mod.docCount) * 100) : 0
      return { ...mod, completedCount: done, pct }
    })
  }, [completedPaths])

  const query = searchQuery.trim().toLowerCase()

  const matchesQuery = (mod) => {
    if (!query) return true
    return (
      mod.title.toLowerCase().includes(query) ||
      mod.description.toLowerCase().includes(query) ||
      mod.category.toLowerCase().includes(query) ||
      mod.topics.some((t) => t.toLowerCase().includes(query))
    )
  }

  const foundationsModule = modulesWithProgress.find((m) => m.id === '01_foundation')
  const showFoundations = foundationsModule && matchesQuery(foundationsModule)

  const pathModules = modulesWithProgress.filter(
    (m) => m.id !== '01_foundation' && matchesQuery(m),
  )

  return (
    <div className="mx-auto max-w-5xl">
      {/* Page Heading */}
      <h1 className="pb-7 text-center text-2xl font-semibold text-gray-800 sm:pb-10 sm:text-3xl">
        All Paths
      </h1>

      {/* Active search indicator */}
      {query && (
        <div className="mb-8 flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
          <span>
            Showing results for <strong className="font-semibold text-gray-900">“{searchQuery}”</strong>
          </span>
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="font-medium text-[#111827] hover:text-[#1F2937]"
          >
            Clear search
          </button>
        </div>
      )}

      {/* Featured Horizontal Foundations Card */}
      {showFoundations && (
        <section className="rounded-lg border border-gray-200/70 bg-white shadow-sm">
          {/* Card Header */}
          <div className="flex flex-col items-center justify-between gap-4 border-gray-200 p-6 pb-0 sm:flex-row sm:p-8 sm:pb-0 md:border-b md:pb-6">
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
              <Link to={`/docs?module=${foundationsModule.id}`} aria-label="Explore Foundations">
                <PathBadge moduleId={foundationsModule.id} size={96} />
              </Link>
              <div className="text-center sm:text-left">
                <Link to={`/docs?module=${foundationsModule.id}`}>
                  <h2 className="text-3xl font-medium text-gray-800 transition-colors hover:text-[#111827]">
                    {foundationsModule.title}
                  </h2>
                </Link>
                <p className="mt-1 text-sm text-gray-500 tabular-nums">
                  {foundationsModule.docCount} Guides · {foundationsModule.estimatedHours}
                  {foundationsModule.completedCount > 0 && (
                    <span className="ml-2 font-medium text-[#111827]">
                      · {foundationsModule.pct}% complete
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="hidden justify-center md:flex">
              <Link
                to={`/docs?module=${foundationsModule.id}`}
                className="odin-btn odin-btn-dark px-12"
              >
                Explore
              </Link>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-6 pt-5 sm:p-8 sm:pt-6">
            <p className="text-base leading-relaxed text-gray-500">
              This is where it all begins! {foundationsModule.description} You&apos;ll build the core habits and environment foundations you need for every specialized path ahead.
            </p>

            {foundationsModule.completedCount > 0 && (
              <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#111827] transition-all duration-300"
                  style={{ width: `${foundationsModule.pct}%` }}
                />
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:justify-between md:mt-5">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                {foundationsModule.topics.slice(0, 5).map((topic) => (
                  <span
                    key={topic}
                    className="rounded bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600"
                  >
                    {topic}
                  </span>
                ))}
              </div>

              <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
                <Link
                  to={`/assessments?module=${foundationsModule.id}`}
                  className="text-sm font-medium text-gray-500 transition-colors hover:text-[#111827]"
                >
                  Take assessment
                </Link>
                <Link
                  to={`/docs?module=${foundationsModule.id}`}
                  className="odin-btn odin-btn-dark w-full px-10 sm:w-auto md:hidden"
                >
                  Explore
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Signature Divider Subheading */}
      {pathModules.length > 0 && (
        <div className="relative my-10 sm:my-12">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#F9FAFB] px-3 text-center text-xl font-medium text-gray-800 sm:px-4 sm:text-2xl">
              Then choose a learning path:
            </span>
          </div>
        </div>
      )}

      {/* 2-Column Learning Path Cards */}
      {pathModules.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
          {pathModules.map((mod) => (
            <article
              key={mod.id}
              className="relative flex flex-col rounded-lg border border-gray-200/70 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              {/* Top Zone: Centered 96px circular badge + PATH / Guides metadata row */}
              <div className="flex flex-col items-center justify-between p-6 pb-0 sm:p-8 sm:pb-0">
                <Link to={`/docs?module=${mod.id}`} aria-label={`Explore ${mod.title}`}>
                  <PathBadge moduleId={mod.id} size={96} />
                </Link>
                <div className="flex w-full justify-between pt-6 text-sm text-gray-500 tabular-nums">
                  <span className="font-medium uppercase tracking-wide">Path</span>
                  <span>{mod.docCount} Guides</span>
                </div>
              </div>

              {/* Middle Zone: Title + Description */}
              <div className="grow p-6 sm:p-8">
                <Link to={`/docs?module=${mod.id}`}>
                  <h2 className="pb-4 text-xl font-medium text-gray-800 transition-colors hover:text-[#111827]">
                    {mod.title}
                  </h2>
                </Link>
                <p className="text-base leading-relaxed text-gray-500">
                  {mod.description}
                </p>

                {mod.completedCount > 0 && (
                  <div className="mt-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs text-gray-500 tabular-nums">
                      <span>Progress</span>
                      <span className="font-medium text-[#111827]">
                        {mod.completedCount}/{mod.docCount} ({mod.pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#111827] transition-all duration-300"
                        style={{ width: `${mod.pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Zone: Dark charcoal Explore button */}
              <div className="flex flex-col items-center justify-center gap-3 p-6 pt-0 sm:flex-row sm:justify-start sm:gap-5 sm:p-8 sm:pt-0">
                <Link
                  to={`/docs?module=${mod.id}`}
                  className="odin-btn odin-btn-dark w-full px-10 sm:w-auto lg:px-12"
                >
                  Explore
                </Link>
                <Link
                  to={`/assessments?module=${mod.id}`}
                  className="text-sm font-medium text-gray-500 transition-colors hover:text-[#111827]"
                >
                  Assessments
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : !showFoundations ? (
        <div className="rounded-lg border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
          <p className="text-base font-medium text-gray-800">
            No learning paths match “{searchQuery}”
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Try searching for Python, Data, Gen AI, DevOps, or Security.
          </p>
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="odin-btn odin-btn-primary mt-6"
          >
            Reset search
          </button>
        </div>
      ) : null}
    </div>
  )
}
