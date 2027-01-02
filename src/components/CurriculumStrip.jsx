import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CURRICULUM_DOCS } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'

// Clean proportional 9-segment curriculum progress indicator styled in The Odin Project teal palette.
export default function CurriculumStrip({ completedPaths = [], activeModuleId = null }) {
  const navigate = useNavigate()
  const [hoveredId, setHoveredId] = useState(null)

  const segments = LEARNING_MODULES.map((mod) => {
    const done = CURRICULUM_DOCS.filter(
      (d) => d.moduleId === mod.id && completedPaths.includes(d.path),
    ).length
    const pct = mod.docCount > 0 ? Math.round((done / mod.docCount) * 100) : 0
    return { ...mod, done, pct }
  })

  const focused =
    segments.find((s) => s.id === hoveredId) ||
    segments.find((s) => s.id === activeModuleId) ||
    null

  return (
    <div>
      <div className="flex h-2 w-full items-stretch gap-1" role="list" aria-label="Curriculum progress">
        {segments.map((seg) => {
          const isFocused = seg.id === hoveredId || seg.id === activeModuleId
          return (
            <button
              key={seg.id}
              type="button"
              role="listitem"
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(seg.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() => navigate(`/docs?module=${seg.id}`)}
              style={{ flexGrow: seg.docCount }}
              className={`h-full min-w-[10px] overflow-hidden rounded-full bg-gray-200 transition-colors ${
                isFocused ? 'bg-gray-300' : 'hover:bg-gray-300'
              }`}
              title={`${seg.number}. ${seg.title}: ${seg.done}/${seg.docCount} docs (${seg.pct}%)`}
              aria-label={`Open ${seg.title}: ${seg.done} of ${seg.docCount} completed`}
            >
              <span
                className="block h-full rounded-full bg-[#111827] transition-all duration-300"
                style={{ width: `${seg.pct}%` }}
              />
            </button>
          )
        })}
      </div>

      <div className="mt-2.5 flex min-h-[18px] flex-wrap items-center justify-between gap-2 text-[12.5px] text-gray-500">
        {focused ? (
          <p className="tabular-nums text-gray-800">
            <span className="font-semibold text-[#111827]">{focused.number}</span>{' '}
            <span className="font-medium">{focused.title}</span>
            <span className="mx-1.5 text-gray-300">·</span>
            <span className="text-gray-500">
              {focused.done} of {focused.docCount} docs ({focused.pct}%)
            </span>
          </p>
        ) : (
          <p>Click any segment to jump directly into that path</p>
        )}
      </div>
    </div>
  )
}
