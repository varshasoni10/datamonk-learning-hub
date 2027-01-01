import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Search,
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectModule = (modId) => {
    setTopicFilter('')
    setSearchParams({ module: modId })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const doneInModule = moduleDocs.filter((d) => isCompleted(d.path)).length
  const docDone = activeDoc ? isCompleted(activeDoc.path) : false

  return (
    <div className="space-y-8">
      {/* Module pill switcher */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => selectModule('00_general')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition ${
            activeModuleId === '00_general'
              ? 'bg-[#111111] text-white'
              : 'bg-[#F4F4F2] text-[#525252] hover:bg-[#EAEAE6] hover:text-[#111111]'
          }`}
        >
          Start Here
        </button>
        {LEARNING_MODULES.map((mod) => {
          const active = activeModuleId === mod.id
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => selectModule(mod.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition ${
                active
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#F4F4F2] text-[#525252] hover:bg-[#EAEAE6] hover:text-[#111111]'
              }`}
            >
              <span className="tabular-nums mr-1 opacity-70">{mod.number}</span>
              {mod.title}
            </button>
          )
        })}
      </div>

      {/* 3-Column Documentation Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_190px]">
        {/* Left index */}
        <aside className="flex max-h-[calc(100vh-8rem)] flex-col overflow-hidden lg:sticky lg:top-20">
          <div className="pb-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="eyebrow">
                {combinedQuery ? `Results (${displayedDocs.length})` : activeModule ? `Module ${activeModule.number}` : 'Guide'}
              </p>
              {!combinedQuery && (
                <span className="tabular-nums text-[11.5px] text-[#787875]">
                  {doneInModule}/{moduleDocs.length}
                </span>
              )}
            </div>
            {!combinedQuery && activeModule && (
              <h2 className="mt-1 text-[15px] font-semibold text-[#111111]">
                {activeModule.title}
              </h2>
            )}

            <label className="relative mt-3 block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#787875]" />
              <input
                type="search"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                placeholder="Filter chapters..."
                className="h-8.5 w-full rounded-full bg-[#F4F4F2] pl-8 pr-3 text-[12.5px] text-[#111111] placeholder:text-[#8E8E88] focus:outline-none focus:ring-2 focus:ring-[#111111]/10"
              />
            </label>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto pt-3 pr-1">
            {groupedSections.length > 0 ? (
              groupedSections.map((group) => (
                <div key={group.section}>
                  <p className="px-2 pb-1.5 text-[11px] font-semibold text-[#787875]">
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
                                ? 'bg-[#FDF2EC] font-medium text-[#D95D24]'
                                : 'text-[#525252] hover:bg-[#F9F9F8] hover:text-[#111111]'
                            }`}
                          >
                            {done && (
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D95D24]" />
                            )}
                            <span className="min-w-0 flex-1 break-words leading-snug">
                              {doc.title}
                              {combinedQuery && (
                                <span className="mt-0.5 block text-[10.5px] font-normal text-[#787875]">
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
                <p className="text-[12.5px] text-[#787875]">No chapters match.</p>
                <button
                  type="button"
                  onClick={() => setTopicFilter('')}
                  className="mt-1 text-[12px] font-medium text-[#D95D24] hover:underline"
                >
                  Clear filter
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Clean white reading column */}
        <article ref={articleRef} className="min-w-0">
          {activeDoc && (
            <div className="mb-8 border-b border-[#EFEFEC] pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="eyebrow">
                    {activeModule ? `${activeModule.number} · ${activeModule.title}` : 'Guide'} / {activeDoc.section}
                  </p>
                  <p className="mt-1.5 truncate font-mono text-[11.5px] text-[#787875]">
                    {activeDoc.path}
                    {!loading && <span className="ml-2">· {readPercent}% read</span>}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Link
                    to={activeModule ? `/assessments?module=${encodeURIComponent(activeModule.id)}` : '/assessments'}
                    className="inline-flex h-8 items-center rounded-full bg-[#F4F4F2] px-3 text-[12px] font-medium text-[#111111] transition hover:bg-[#EAEAE6]"
                  >
                    Take assessment
                  </Link>

                  <button
                    type="button"
                    onClick={() => onToggleCompleted(activeDoc.path, activeDoc)}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium transition ${
                      docDone
                        ? 'bg-[#FDF2EC] text-[#D95D24]'
                        : 'bg-[#111111] text-white hover:bg-[#2A2A2A]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {docDone ? 'Completed' : 'Mark complete'}
                  </button>

                  <a
                    href={`${GITHUB_BLOB_BASE_URL}${encodeURI(activeDoc.path)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#787875] hover:bg-[#F4F4F2] hover:text-[#111111]"
                    title="View on GitHub"
                    aria-label="View on GitHub"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="mt-4 h-0.5 w-full overflow-hidden rounded-full bg-[#EFEFEC]">
                <div
                  className="h-full bg-[#D95D24] transition-all duration-150"
                  style={{ width: `${loading ? 0 : readPercent}%` }}
                />
              </div>
            </div>
          )}

          {loading ? (
            <div className="space-y-4 py-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-[#F4F4F2]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#F4F4F2]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[#F4F4F2]" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-[#F4F4F2]" />
            </div>
          ) : error ? (
            <div className="gb-card p-6 text-center">
              <p className="text-[14px] font-medium text-[#111111]">Unable to load document</p>
              <p className="mt-1 text-[13px] text-[#525252]">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="mt-4 rounded-full bg-[#111111] px-4 py-1.5 text-[12.5px] font-medium text-white"
              >
                Retry
              </button>
            </div>
          ) : (
            <MarkdownViewer content={markdown} docPath={activeDoc?.path || ''} />
          )}

          {(prevDoc || nextDoc) && !loading && (
            <nav className="mt-12 grid grid-cols-1 gap-3 border-t border-[#EFEFEC] pt-6 sm:grid-cols-2">
              {prevDoc ? (
                <button
                  type="button"
                  onClick={() => selectDoc(prevDoc)}
                  className="gb-card gb-card-hover flex items-center gap-3 px-4 py-3.5 text-left"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0 text-[#787875]" />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#787875]">Previous</span>
                    <span className="block truncate text-[13.5px] font-medium text-[#111111]">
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
                    <span className="block text-[11px] text-[#787875]">Next</span>
                    <span className="block truncate text-[13.5px] font-medium text-[#111111]">
                      {nextDoc.title}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#787875]" />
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
              <ul className="mt-3 space-y-2 border-l border-[#EFEFEC]">
                {tocHeadings.slice(0, 24).map((h, i) => (
                  <li key={`${h.id}-${i}`}>
                    <a
                      href={`#${h.id}`}
                      className={`block border-l border-transparent py-0.5 text-[12.5px] leading-snug text-[#787875] transition hover:border-[#D95D24] hover:text-[#111111] ${
                        h.level === 3 ? 'pl-4 text-[12px]' : 'pl-3'
                      }`}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[12px] text-[#787875]">No subsections.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
