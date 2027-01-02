import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  List,
  Search,
  X,
} from 'lucide-react'
import MarkdownViewer from '../components/MarkdownViewer.jsx'
import {
  CURRICULUM_DOCS,
  GITHUB_BLOB_BASE_URL,
  RAW_BASE_URL,
  getDocByPath,
  getDocsByModule,
} from '../data/curriculumCatalog.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'
import { extractTocHeadings } from '../utils/assessmentMeta.js'

function groupBySection(docs) {
  const groups = []
  const map = new Map()
  for (const doc of docs) {
    if (!map.has(doc.section)) {
      const entry = { section: doc.section, docs: [] }
      map.set(doc.section, entry)
      groups.push(entry)
    }
    map.get(doc.section).docs.push(doc)
  }
  return groups
}

// GitBook-inspired Documentation Reader: airy white canvas, crisp left chapter index,
// serene reading column, and clean right-hand Table of Contents.
export default function DocsPage({
  globalSearch = '',
  isCompleted,
  onToggleCompleted,
  onRecordView,
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const moduleParam = searchParams.get('module')
  const fileParam = searchParams.get('file')

  const [topicFilter, setTopicFilter] = useState('')
  const [mobileChaptersOpen, setMobileChaptersOpen] = useState(false)
  const [markdown, setMarkdown] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [readPercent, setReadPercent] = useState(0)
  const articleRef = useRef(null)

  const activeDoc = useMemo(() => {
    if (fileParam) {
      const exact = getDocByPath(fileParam) || getDocByPath(`curriculum2/${fileParam}`)
      if (exact) return exact
    }
    if (moduleParam) {
      const moduleDocs = getDocsByModule(moduleParam)
      if (moduleDocs.length > 0) return moduleDocs[0]
    }
    return CURRICULUM_DOCS.find((d) => d.fileName === 'README_FIRST.md') || CURRICULUM_DOCS[0]
  }, [fileParam, moduleParam])

  const activeModuleId = moduleParam || activeDoc?.moduleId || '01_foundation'
  const activeModule = LEARNING_MODULES.find((m) => m.id === activeModuleId) || null

  const moduleDocs = useMemo(() => {
    if (activeModuleId === '00_general') {
      return CURRICULUM_DOCS.filter((d) => d.moduleId === '00_general')
    }
    return getDocsByModule(activeModuleId)
  }, [activeModuleId])

  const combinedQuery = (topicFilter || globalSearch).trim().toLowerCase()
  const displayedDocs = useMemo(() => {
    if (!combinedQuery) return moduleDocs
    return CURRICULUM_DOCS.filter(
      (doc) =>
        doc.title.toLowerCase().includes(combinedQuery) ||
        doc.section.toLowerCase().includes(combinedQuery) ||
        doc.path.toLowerCase().includes(combinedQuery),
    )
  }, [combinedQuery, moduleDocs])

  const groupedSections = useMemo(() => groupBySection(displayedDocs), [displayedDocs])
  const tocHeadings = useMemo(() => extractTocHeadings(markdown), [markdown])

  const activeIndexInModule = activeDoc
    ? moduleDocs.findIndex((d) => d.path === activeDoc.path)
    : -1
  const prevDoc = activeIndexInModule > 0 ? moduleDocs[activeIndexInModule - 1] : null
  const nextDoc =
    activeIndexInModule >= 0 && activeIndexInModule < moduleDocs.length - 1
      ? moduleDocs[activeIndexInModule + 1]
      : null

  useEffect(() => {
    if (!activeDoc) return
    let cancelled = false
    setLoading(true)
    setError('')
    setReadPercent(0)
    onRecordView?.(activeDoc)

    const rawUrl = `${RAW_BASE_URL}${encodeURI(activeDoc.path)}`
    fetch(rawUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} while loading document`)
        return res.text()
      })
      .then((text) => {
        if (!cancelled) {
          setMarkdown(text)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load Markdown file from GitHub.')
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [activeDoc, reloadKey, onRecordView])

  useEffect(() => {
    const handleScroll = () => {
      const el = articleRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.65)
      const scrolled = Math.max(0, -rect.top + 80)
      setReadPercent(Math.min(100, Math.round((scrolled / totalScrollable) * 100)))
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [markdown, loading])

  const selectDoc = (doc) => {
    const nextParams = {}
    if (doc.moduleId !== '00_general') nextParams.module = doc.moduleId
    nextParams.file = doc.path
    setSearchParams(nextParams)
    setMobileChaptersOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectModule = (modId) => {
    setTopicFilter('')
    setMobileChaptersOpen(false)
    setSearchParams({ module: modId })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const doneInModule = moduleDocs.filter((d) => isCompleted(d.path)).length
  const docDone = activeDoc ? isCompleted(activeDoc.path) : false

  return (
    <div className="space-y-8">
      {/* Clean Path Switcher & Chapter Search bar (replaces horizontal scrolling pills) */}
      <div className="flex flex-col gap-3 rounded-lg border border-gray-200/80 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Link
            to="/paths"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-[#111827]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Paths</span>
          </Link>

          <span className="hidden h-5 w-px bg-gray-200 sm:block" aria-hidden="true" />

          <div className="min-w-0 flex-1 sm:flex-initial">
            <label htmlFor="docs-module-select" className="sr-only">
              Switch learning path
            </label>
            <select
              id="docs-module-select"
              value={activeModuleId}
              onChange={(e) => selectModule(e.target.value)}
              className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 shadow-xs transition-colors hover:border-gray-400 focus:border-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]/20 sm:w-[270px]"
            >
              <option value="00_general">Start Here · Course Guide</option>
              {LEARNING_MODULES.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  {mod.number} · {mod.title} ({mod.docCount})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Clean inline search input */}
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            placeholder="Search chapters across all paths..."
            className="h-9 w-full rounded-md border border-gray-300 bg-gray-50 pl-9 pr-8 text-sm text-gray-800 placeholder:text-gray-400 transition-colors focus:border-[#111827] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#111827]/20"
          />
          {topicFilter && (
            <button
              type="button"
              onClick={() => setTopicFilter('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:bg-gray-200/70 hover:text-gray-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3-Column Documentation Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[260px_minmax(0,1fr)_210px] xl:gap-10">
        {/* Mobile collapsible chapters toggle */}
        <button
          type="button"
          onClick={() => setMobileChaptersOpen((prev) => !prev)}
          aria-expanded={mobileChaptersOpen || Boolean(combinedQuery)}
          className="flex w-full items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-800 shadow-sm lg:hidden"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4 text-gray-500" />
            <span>
              {combinedQuery
                ? `Search results (${displayedDocs.length})`
                : `Chapters (${moduleDocs.length})`}
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-gray-500 transition-transform ${
              mobileChaptersOpen || Boolean(combinedQuery) ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Left index (collapsible on mobile, sticky on desktop) */}
        <aside
          className={`${
            mobileChaptersOpen || Boolean(combinedQuery) ? 'flex' : 'hidden'
          } max-h-[55vh] flex-col overflow-hidden rounded-lg border border-gray-200 bg-white p-4 shadow-sm lg:sticky lg:top-20 lg:flex lg:max-h-[calc(100vh-8rem)] lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          <div className="border-b border-gray-200 pb-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="eyebrow">
                {combinedQuery ? `Results (${displayedDocs.length})` : activeModule ? `Module ${activeModule.number}` : 'Guide'}
              </p>
              {!combinedQuery && (
                <span className="tabular-nums text-[11.5px] text-[#6B7280]">
                  {doneInModule}/{moduleDocs.length}
                </span>
              )}
            </div>
            {!combinedQuery && activeModule && (
              <h2 className="mt-1 text-[15px] font-semibold text-[#1F2937]">
                {activeModule.title}
              </h2>
            )}
            {topicFilter && (
              <button
                type="button"
                onClick={() => setTopicFilter('')}
                className="mt-1 text-xs font-medium text-[#111827] hover:underline"
              >
                Clear search
              </button>
            )}
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto pt-3 pr-1">
            {groupedSections.length > 0 ? (
              groupedSections.map((group) => (
                <div key={group.section}>
                  <p className="px-2 pb-1.5 text-[11px] font-semibold text-[#6B7280]">
                    {group.section}
                  </p>
                  <ul className="space-y-0.5">
                    {group.docs.map((doc) => {
                      const isActive = activeDoc?.path === doc.path
                      const done = isCompleted(doc.path)
                      return (
                        <li key={doc.path}>
                          <button
                            type="button"
                            onClick={() => selectDoc(doc)}
                            className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition ${
                              isActive
                                ? 'bg-[#F3F4F6] font-medium text-[#111827]'
                                : 'text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#1F2937]'
                            }`}
                          >
                            {done && (
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#111827]" />
                            )}
                            <span className="min-w-0 flex-1 break-words leading-snug">
                              {doc.title}
                              {combinedQuery && (
                                <span className="mt-0.5 block text-[10.5px] font-normal text-[#6B7280]">
                                  {doc.moduleId}
                                </span>
                              )}
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))
            ) : (
              <div className="px-2 py-6">
                <p className="text-[12.5px] text-[#6B7280]">No chapters match.</p>
                <button
                  type="button"
                  onClick={() => setTopicFilter('')}
                  className="mt-1 text-[12px] font-medium text-[#111827] hover:underline"
                >
                  Clear filter
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Clean white reading card */}
        <article ref={articleRef} className="min-w-0 overflow-x-clip rounded-lg border border-gray-200/80 bg-white px-4 py-6 shadow-sm sm:px-10 sm:py-9">
          {activeDoc && (
            <div className="mb-8 border-b border-[#E5E7EB] pb-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="min-w-0 sm:flex-1">
                  <p className="eyebrow">
                    {activeModule ? `${activeModule.number} · ${activeModule.title}` : 'Guide'} / {activeDoc.section}
                  </p>
                  {!loading && (
                    <p className="mt-1.5 text-[12px] text-[#6B7280] tabular-nums">
                      {readPercent}% read
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Link
                    to={activeModule ? `/assessments?module=${encodeURIComponent(activeModule.id)}` : '/assessments'}
                    className="inline-flex h-8 items-center rounded-full bg-[#F3F4F6] px-3 text-[12px] font-medium text-[#1F2937] transition hover:bg-[#E5E7EB]"
                  >
                    Take assessment
                  </Link>

                  <button
                    type="button"
                    onClick={() => onToggleCompleted(activeDoc.path, activeDoc)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium transition ${
                      docDone
                        ? 'bg-[#F3F4F6] text-[#111827]'
                        : 'bg-[#1F2937] text-white hover:bg-[#374151]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {docDone ? 'Completed' : 'Mark complete'}
                  </button>

                  <a
                    href={`${GITHUB_BLOB_BASE_URL}${encodeURI(activeDoc.path)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#1F2937]"
                    title="View on GitHub"
                    aria-label="View on GitHub"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="mt-4 h-0.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full bg-[#111827] transition-all duration-150"
                  style={{ width: `${loading ? 0 : readPercent}%` }}
                />
              </div>
            </div>
          )}

          {loading ? (
            <div className="space-y-4 py-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-[#F3F4F6]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#F3F4F6]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[#F3F4F6]" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-[#F3F4F6]" />
            </div>
          ) : error ? (
            <div className="gb-card p-6 text-center">
              <p className="text-[14px] font-medium text-[#1F2937]">Unable to load document</p>
              <p className="mt-1 text-[13px] text-[#4B5563]">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="mt-4 rounded-full bg-[#1F2937] px-4 py-1.5 text-[12.5px] font-medium text-white"
              >
                Retry
              </button>
            </div>
          ) : (
            <MarkdownViewer content={markdown} docPath={activeDoc?.path || ''} />
          )}

          {(prevDoc || nextDoc) && !loading && (
            <nav className="mt-12 grid grid-cols-1 gap-3 border-t border-[#E5E7EB] pt-6 sm:grid-cols-2">
              {prevDoc ? (
                <button
                  type="button"
                  onClick={() => selectDoc(prevDoc)}
                  className="gb-card gb-card-hover flex items-center gap-3 px-4 py-3.5 text-left"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-[#6B7280]" />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#6B7280]">Previous</span>
                    <span className="block truncate text-[13.5px] font-medium text-[#1F2937]">
                      {prevDoc.title}
                    </span>
                  </div>
                </button>
              ) : (
                <div />
              )}

              {nextDoc && (
                <button
                  type="button"
                  onClick={() => selectDoc(nextDoc)}
                  className="gb-card gb-card-hover flex items-center justify-between gap-3 px-4 py-3.5 text-right"
                >
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] text-[#6B7280]">Next</span>
                    <span className="block truncate text-[13.5px] font-medium text-[#1F2937]">
                      {nextDoc.title}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280]" />
                </button>
              )}
            </nav>
          )}
        </article>

        {/* Right TOC */}
        <aside className="hidden xl:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
            <p className="eyebrow">On this page</p>
            {tocHeadings.length > 0 ? (
              <ul className="mt-3 space-y-2 border-l border-[#E5E7EB]">
                {tocHeadings.slice(0, 24).map((h, i) => (
                  <li key={`${h.id}-${i}`}>
                    <a
                      href={`#${h.id}`}
                      className={`block border-l border-transparent py-0.5 text-[12.5px] leading-snug text-[#6B7280] transition hover:border-[#111827] hover:text-[#1F2937] ${
                        h.level === 3 ? 'pl-4 text-[12px]' : 'pl-3'
                      }`}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[12px] text-[#6B7280]">No subsections.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
