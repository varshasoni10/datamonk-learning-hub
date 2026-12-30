import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import MarkdownViewer from '../components/MarkdownViewer.jsx'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  FileTextIcon,
  SearchIcon,
} from '../components/Icons.jsx'
import {
  CURRICULUM_DOCS,
  GITHUB_BLOB_BASE_URL,
  RAW_BASE_URL,
  getDocByPath,
  getDocsByModule,
} from '../data/curriculumCatalog.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'

// Groups an array of doc entries by their section label while preserving order.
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

// Interactive Documentation Reader displaying real curriculum2 modules,
// subtopic navigation, topic search, and live GitHub Markdown rendering.
export default function DocsPage({ globalSearch = '', isCompleted, onToggleCompleted }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const moduleParam = searchParams.get('module')
  const fileParam = searchParams.get('file')

  const [topicFilter, setTopicFilter] = useState('')
  const [markdown, setMarkdown] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  // Determine active module and active doc cleanly from URL params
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

  const activeModuleId = moduleParam || (activeDoc ? activeDoc.moduleId : '01_foundation')
  const activeModule = LEARNING_MODULES.find((m) => m.id === activeModuleId) || null

  const moduleDocs = useMemo(() => {
    if (activeModuleId === '00_general') {
      return CURRICULUM_DOCS.filter((d) => d.moduleId === '00_general')
    }
    return getDocsByModule(activeModuleId)
  }, [activeModuleId])

  // Search across all docs if typing in filter or global header search;
  // otherwise display the selected module's grouped topics.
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

  // Previous / Next lesson within the current module
  const activeIndexInModule = activeDoc
    ? moduleDocs.findIndex((d) => d.path === activeDoc.path)
    : -1
  const prevDoc = activeIndexInModule > 0 ? moduleDocs[activeIndexInModule - 1] : null
  const nextDoc =
    activeIndexInModule >= 0 && activeIndexInModule < moduleDocs.length - 1
      ? moduleDocs[activeIndexInModule + 1]
      : null

  // Fetch raw Markdown from GitHub whenever activeDoc changes
  useEffect(() => {
    if (!activeDoc) return
    let cancelled = false
    setLoading(true)
    setError('')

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
  }, [activeDoc, reloadKey])

  const selectDoc = (doc) => {
    const nextParams = {}
    if (doc.moduleId !== '00_general') {
      nextParams.module = doc.moduleId
    }
    nextParams.file = doc.path
    setSearchParams(nextParams)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectModule = (modId) => {
    setTopicFilter('')
    setSearchParams({ module: modId })
  }

  const completedCountInModule = moduleDocs.filter((d) => isCompleted(d.path)).length
  const docDone = activeDoc ? isCompleted(activeDoc.path) : false

  return (
    <div className="space-y-4">
      {/* Compact module switcher bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs">
        <button
          type="button"
          onClick={() => selectModule('00_general')}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            activeModuleId === '00_general'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <span className="mr-1 opacity-70">{mod.number}</span>
              {mod.title}
            </button>
          )
        })}
      </div>

      {/* Main split pane: topic tree + Markdown reader */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Topic Explorer */}
        <aside className="flex max-h-[calc(100vh-11rem)] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:sticky lg:top-20">
          <div className="border-b border-slate-100 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate text-sm font-semibold text-slate-900">
                {combinedQuery
                  ? `Search Results (${displayedDocs.length})`
                  : activeModule
                  ? `Module ${activeModule.number}: ${activeModule.title}`
                  : 'Getting Started'}
              </h2>
              {!combinedQuery && (
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  {completedCountInModule}/{moduleDocs.length}
                </span>
              )}
            </div>

            <label className="relative mt-3 block">
              <span className="sr-only">Filter topics</span>
              <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                placeholder="Search all 179 topics..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </label>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-3">
            {groupedSections.length > 0 ? (
              groupedSections.map((group) => (
                <div key={group.section}>
                  <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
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
                            className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                              isActive
                                ? 'bg-indigo-50 font-semibold text-indigo-700'
                                : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                          >
                            {done ? (
                              <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            ) : (
                              <FileTextIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                            <span className="min-w-0 flex-1 break-words leading-snug">
                              {doc.title}
                              {combinedQuery && (
                                <span className="mt-0.5 block text-[10px] font-normal text-slate-400">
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
              <div className="px-3 py-8 text-center">
                <p className="text-xs font-medium text-slate-600">No topics found</p>
                <button
                  type="button"
                  onClick={() => setTopicFilter('')}
                  className="mt-2 text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Markdown Reader Panel */}
        <article className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-8">
          {/* Reader top action bar */}
          {activeDoc && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-indigo-600">
                  {activeModule ? `Module ${activeModule.number}: ${activeModule.title}` : 'Course Guide'}
                  {' · '}
                  <span className="text-slate-500">{activeDoc.section}</span>
                </p>
                <p className="mt-0.5 truncate text-[11px] font-mono text-slate-400">
                  {activeDoc.path}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/quizzes?ai=1&module=${encodeURIComponent(activeModuleId)}&file=${encodeURIComponent(activeDoc.path)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/80 transition hover:bg-indigo-100"
                >
                  AI Quiz
                </Link>
                <button
                  type="button"
                  onClick={() => onToggleCompleted(activeDoc.path)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    docDone
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-900 text-white hover:bg-indigo-600'
                  }`}
                >
                  <CheckCircleIcon className="h-3.5 w-3.5" />
                  {docDone ? 'Completed' : 'Mark Complete'}
                </button>
                <a
                  href={`${GITHUB_BLOB_BASE_URL}${encodeURI(activeDoc.path)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                >
                  GitHub
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* Content states */}
          {loading ? (
            <div className="space-y-4 py-8">
              <div className="h-8 w-2/3 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
              <div className="mt-6 h-32 w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center">
              <p className="text-sm font-semibold text-rose-800">
                Could not load this Markdown document
              </p>
              <p className="mt-1 text-xs text-rose-600">{error}</p>
              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600"
                >
                  Retry
                </button>
                {activeDoc && (
                  <a
                    href={`${GITHUB_BLOB_BASE_URL}${encodeURI(activeDoc.path)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-50"
                  >
                    Open on GitHub
                  </a>
                )}
              </div>
            </div>
          ) : (
            <MarkdownViewer content={markdown} docPath={activeDoc?.path || ''} />
          )}

          {/* Lesson footer navigation */}
          {(prevDoc || nextDoc) && !loading && (
            <div className="mt-10 flex flex-col justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row">
              {prevDoc ? (
                <button
                  type="button"
                  onClick={() => selectDoc(prevDoc)}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40"
                >
                  <span className="block text-[11px] font-medium text-slate-400">
                    &larr; Previous Lesson
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-slate-800">
                    {prevDoc.title}
                  </span>
                </button>
              ) : (
                <div />
              )}

              {nextDoc && (
                <button
                  type="button"
                  onClick={() => selectDoc(nextDoc)}
                  className="inline-flex items-center justify-between gap-4 rounded-xl bg-slate-900 px-4 py-3 text-left text-white transition hover:bg-indigo-600 sm:text-right"
                >
                  <div>
                    <span className="block text-[11px] font-medium text-slate-300">
                      Next Lesson
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold">
                      {nextDoc.title}
                    </span>
                  </div>
                  <ArrowRightIcon className="h-4 w-4 shrink-0" />
                </button>
              )}
            </div>
          )}

          {/* Helpful dashboard return link */}
          <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
            <Link to="/" className="font-medium text-slate-500 hover:text-indigo-600">
              &larr; Back to Dashboard
            </Link>
            <Link
              to={
                activeModule
                  ? `/quizzes?module=${activeModule.id}`
                  : '/quizzes'
              }
              className="font-medium text-indigo-600 hover:text-indigo-700"
            >
              Take Module Quiz &rarr;
            </Link>
          </div>
        </article>
      </div>
    </div>
  )
}
