import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CURRICULUM_DOCS } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'

// Clean proportional 9-segment curriculum progress indicator in the GitBook palette.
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
              className={`h-full min-w-[10px] overflow-hidden rounded-full bg-[#ECECE8] transition-colors ${
                isFocused ? 'bg-[#DEDED8]' : 'hover:bg-[#E2E2DC]'
              }`}
              title={`${seg.number}. ${seg.title}: ${seg.done}/${seg.docCount} docs (${seg.pct}%)`}
              aria-label={`Open ${seg.title}: ${seg.done} of ${seg.docCount} completed`}
            >
              <span
                className="block h-full rounded-full bg-[#D95D24] transition-all duration-300"
                style={{ width: `${seg.pct}%` }}
              />
            </button>
          )
        })}
      </div>

      <div className="mt-2.5 flex min-h-[18px] flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#787875]">
        {focused ? (
          <p className="tabular-nums text-[#111111]">
            <span className="font-semibold text-[#D95D24]">{focused.number}</span>{' '}
            <span className="font-medium">{focused.title}</span>
            <span className="mx-1.5 text-[#D8D8D3]">·</span>
            <span className="text-[#525252]">
              {focused.done} of {focused.docCount} docs ({focused.pct}%)
            </span>
          </p>
        ) : (
          <p>Click any segment to jump directly into that module</p>
        )}
      </div>
    </div>
  )
}
