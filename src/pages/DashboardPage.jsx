import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ModuleCard from '../components/ModuleCard.jsx'
import StatCard from '../components/StatCard.jsx'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  FileTextIcon,
  HelpCircleIcon,
  LayersIcon,
  SearchIcon,
} from '../components/Icons.jsx'
import {
  LEARNING_GUIDELINES,
  LEARNING_MODULES,
  MODULE_CATEGORIES,
  REPO_INFO,
  getTotalModuleDocs,
} from '../data/curriculumData.js'
import { CURRICULUM_DOCS } from '../data/curriculumCatalog.js'

// Primary landing dashboard with a compact hero + metrics bar so the
// Curriculum Modules grid is immediately visible above the fold on desktop.
export default function DashboardPage({
  searchQuery = '',
  onSearchChange,
  completedPaths = [],
  quizAttempts = [],
}) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const totalModuleDocs = useMemo(() => getTotalModuleDocs(), [])

  // Merge live localStorage completion counts into each module card
  const modulesWithProgress = useMemo(() => {
    return LEARNING_MODULES.map((mod) => {
      const doneInMod = CURRICULUM_DOCS.filter(
        (doc) => doc.moduleId === mod.id && completedPaths.includes(doc.path),
      ).length
      return { ...mod, completedCount: doneInMod }
    })
  }, [completedPaths])

  const filteredModules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return modulesWithProgress.filter((mod) => {
      const matchesCategory =
        selectedCategory === 'All' || mod.category === selectedCategory
      if (!matchesCategory) return false
      if (!query) return true

      return (
        mod.title.toLowerCase().includes(query) ||
        mod.description.toLowerCase().includes(query) ||
        mod.id.toLowerCase().includes(query) ||
        mod.topics.some((topic) => topic.toLowerCase().includes(query))
      )
    })
  }, [searchQuery, selectedCategory, modulesWithProgress])

  const totalCompleted = completedPaths.length
  const averageQuizScore =
    quizAttempts.length > 0
      ? Math.round(
          quizAttempts.reduce((sum, a) => sum + a.percent, 0) / quizAttempts.length,
        )
      : null

  return (
    <div className="space-y-6">
      {/* Compact welcome hero */}
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 px-6 py-5 text-white shadow-sm sm:px-7">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              DataMonk Learning Hub
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Browse all {LEARNING_MODULES.length} modules and {REPO_INFO.totalMarkdownFiles} technical Markdown lessons from{' '}
              <span className="font-medium text-indigo-200">{REPO_INFO.name}/{REPO_INFO.rootPath}</span>.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              to="/docs?module=01_foundation"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 sm:text-sm"
            >
              Start Learning
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <a
              href={REPO_INFO.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-medium text-white ring-1 ring-white/15 transition hover:bg-white/20 sm:text-sm"
            >
              Source Repo
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Compact summary metrics row */}
      <section aria-label="Learning overview metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Modules"
          value={LEARNING_MODULES.length}
          helperText="Foundations to Career"
          icon={<LayersIcon className="h-5 w-5" />}
          tone="indigo"
        />
        <StatCard
          label="Markdown Docs"
          value={REPO_INFO.totalMarkdownFiles}
          helperText={`${totalModuleDocs} lessons + guide`}
          icon={<FileTextIcon className="h-5 w-5" />}
          tone="sky"
        />
        <StatCard
          label="Completed"
          value={`${totalCompleted} / ${REPO_INFO.totalMarkdownFiles}`}
          helperText="Saved locally"
          icon={<CheckCircleIcon className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          label="Quizzes"
          value={quizAttempts.length}
          helperText={
            averageQuizScore !== null
              ? `Avg score: ${averageQuizScore}%`
              : 'Attempt your first quiz'
          }
          icon={<HelpCircleIcon className="h-5 w-5" />}
          tone="violet"
        />
      </section>

      {/* Curriculum Modules grid placed immediately above the fold */}
      <section aria-labelledby="modules-heading" className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 id="modules-heading" className="text-lg font-semibold tracking-tight text-slate-900">
              Curriculum Modules
            </h3>
            <p className="text-xs text-slate-500">
              Showing {filteredModules.length} of {LEARNING_MODULES.length} modules
              {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {MODULE_CATEGORIES.map((category) => {
              const active = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>
        </div>

        {/* Mobile search input */}
        <label className="relative block sm:hidden">
          <span className="sr-only">Search modules</span>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search modules or topics..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </label>

        {filteredModules.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredModules.map((module) => (
              <ModuleCard key={module.id} module={module} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No modules match your current filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All')
                onSearchChange('')
              }}
              className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Learning approach highlight moved cleanly below the module grid */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Recommended Learning Approach
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Adapted from <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">{REPO_INFO.readmeFile}</code>
            </p>
          </div>
          <Link
            to="/docs?file=README_FIRST.md"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Read README_FIRST.md &rarr;
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {LEARNING_GUIDELINES.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-semibold text-indigo-700">
                {idx + 1}
              </span>
              <h4 className="mt-2 text-xs font-semibold text-slate-900">
                {item.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
