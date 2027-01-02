import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { getDocByPath } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'

// GitBook-styled text-first Bookmarks page.
export default function BookmarksPage({
  bookmarks = [],
  globalSearch = '',
  isCompleted,
  onToggleBookmark,
}) {
  const docs = useMemo(() => {
    const query = globalSearch.trim().toLowerCase()
    return bookmarks
      .map(
        (path) =>
          getDocByPath(path) || {
            path,
            title: path.split('/').pop(),
            moduleId: '00_general',
            section: 'Guide',
          },
      )
      .filter((doc) => {
        if (!query) return true
        return (
          doc.title.toLowerCase().includes(query) ||
          doc.section.toLowerCase().includes(query) ||
          doc.path.toLowerCase().includes(query)
        )
      })
  }, [bookmarks, globalSearch])

  return (
    <div className="space-y-12">
      <div className="max-w-xl">
        <p className="eyebrow">Bookmarks</p>
        <h2 className="mt-3 text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#1F2937] sm:text-[42px]">
          Saved chapters
        </h2>
        <p className="mt-3 text-[15.5px] text-[#4B5563] tabular-nums">
          {bookmarks.length} {bookmarks.length === 1 ? 'guide' : 'guides'} saved for quick reference.
        </p>
      </div>

      {docs.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {docs.map((doc, idx) => {
            const mod = LEARNING_MODULES.find((m) => m.id === doc.moduleId)
            const done = isCompleted(doc.path)
            return (
              <article key={doc.path} className="gb-card flex min-h-[220px] flex-col justify-between p-7">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="tabular-nums font-semibold text-[#111827]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[#6B7280]">
                    {done ? 'Completed' : mod ? `Module ${mod.number}` : 'Guide'}
                  </span>
                </div>

                <div className="pt-8">
                  <p className="text-[12px] text-[#6B7280]">{doc.section}</p>
                  <h3 className="mt-1 text-[18px] font-semibold tracking-[-0.015em] text-[#1F2937]">
                    {doc.title}
                  </h3>
                  <div className="mt-5 flex items-center gap-2">
                    <Link
                      to={
                        doc.moduleId !== '00_general'
                          ? `/docs?module=${encodeURIComponent(doc.moduleId)}&file=${encodeURIComponent(doc.path)}`
                          : `/docs?file=${encodeURIComponent(doc.path)}`
                      }
                      className="inline-flex h-8.5 items-center rounded-full bg-[#1F2937] px-4 text-[12.5px] font-medium text-white hover:bg-[#374151]"
                    >
                      Read
                    </Link>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(doc.path, doc)}
                      className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full bg-white text-[#6B7280] ring-1 ring-[#D1D5DB] hover:text-[#B91C1C]"
                      title="Remove bookmark"
                      aria-label="Remove bookmark"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="gb-card p-10">
          <p className="text-[15px] font-medium text-[#1F2937]">No bookmarks yet</p>
          <p className="mt-1 text-[14px] text-[#4B5563]">
            Click <strong>Save</strong> inside any chapter to keep it bookmarked here.
          </p>
          <Link
            to="/docs?module=01_foundation"
            className="mt-5 inline-flex h-9 items-center rounded-full bg-[#1F2937] px-5 text-[13px] font-medium text-white"
          >
            Browse docs
          </Link>
        </div>
      )}
    </div>
  )
}
