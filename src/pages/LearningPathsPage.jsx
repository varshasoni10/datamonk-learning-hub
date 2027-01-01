import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CurriculumStrip from '../components/CurriculumStrip.jsx'
import { CURRICULUM_DOCS } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES, MODULE_CATEGORIES, REPO_INFO } from '../data/curriculumData.js'

// GitBook-inspired text-first Curriculum page featuring numbered #F9F9F8 cards (no images).
export default function LearningPathsPage({
  searchQuery = '',
  onSearchChange,
  completedPaths = [],
}) {
  const [selectedCategory, setSelectedCategory] = useState('All')

  const modulesWithProgress = useMemo(() => {
    return LEARNING_MODULES.map((mod) => {
      const done = CURRICULUM_DOCS.filter(
        (d) => d.moduleId === mod.id && completedPaths.includes(d.path),
      ).length
      const pct = mod.docCount > 0 ? Math.round((done / mod.docCount) * 100) : 0
      return { ...mod, completedCount: done, pct }
    })
  }, [completedPaths])

  const filteredModules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return modulesWithProgress.filter((mod) => {
      if (selectedCategory !== 'All' && mod.category !== selectedCategory) return false
      if (!query) return true
      return (
        mod.title.toLowerCase().includes(query) ||
        mod.description.toLowerCase().includes(query) ||
        mod.topics.some((t) => t.toLowerCase().includes(query))
      )
    })
  }, [modulesWithProgress, selectedCategory, searchQuery])

  const totalDocs = REPO_INFO.totalMarkdownFiles
  const totalDone = completedPaths.length
  const totalHours = LEARNING_MODULES.reduce((sum, m) => sum + parseInt(m.estimatedHours, 10), 0)

  return (
    <div className="space-y-14">
      <section className="max-w-2xl">
        <p className="eyebrow">Curriculum</p>
        <h2 className="mt-3 text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[44px]">
          All {LEARNING_MODULES.length} learning modules
        </h2>
        <p className="mt-4 text-[16px] leading-[1.6] text-[#525252] tabular-nums">
          {totalDone} of {totalDocs} guides completed across roughly {totalHours} hours of hands-on material. Pick any module below to begin.
        </p>
      </section>

      <CurriculumStrip completedPaths={completedPaths} />

      {/* Category pill filters */}
      <div className="flex flex-wrap items-center gap-2">
        {MODULE_CATEGORIES.map((category) => {
          const active = selectedCategory === category
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
                active
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#F4F4F2] text-[#525252] hover:bg-[#EAEAE6] hover:text-[#111111]'
              }`}
            >
              {category}
            </button>
          )
        })}
      </div>

      {/* Pure typographic numbered cards — exact GitBook cadence, NO images */}
      {filteredModules.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredModules.map((mod) => (
            <article
              key={mod.id}
              className="gb-card flex min-h-[280px] flex-col justify-between p-7"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="tabular-nums text-[13px] font-semibold text-[#D95D24]">
                  {mod.number}
                </span>
                <span className="text-[12px] text-[#787875]">{mod.category}</span>
              </div>

              <div className="pt-10">
                <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111]">
                  {mod.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.58] text-[#525252]">
                  {mod.description}
                </p>
                <p className="mt-3 text-[12px] text-[#787875] tabular-nums">
                  {mod.completedCount}/{mod.docCount} docs · {mod.estimatedHours}
                </p>

                <div className="mt-5 flex items-center gap-2">
                  <Link
                    to={`/docs?module=${mod.id}`}
                    className="inline-flex h-8.5 items-center rounded-full bg-[#111111] px-4 text-[12.5px] font-medium text-white transition hover:bg-[#2A2A2A]"
                  >
                    Read module
                  </Link>
                  <Link
                    to={`/assessments?module=${mod.id}`}
                    className="inline-flex h-8.5 items-center rounded-full bg-white px-4 text-[12.5px] font-medium text-[#111111] ring-1 ring-[#E5E5E0] transition hover:bg-[#F4F4F2]"
                  >
                    Assess
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="gb-card px-6 py-12 text-center">
          <p className="text-[15px] font-medium text-[#111111]">No matching modules</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All')
              onSearchChange('')
            }}
            className="mt-4 rounded-full bg-[#111111] px-4 py-2 text-[13px] font-medium text-white"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  )
}
