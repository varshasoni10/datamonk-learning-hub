import { useEffect, useMemo, useState } from 'react'
import { CURRICULUM_DOCS, getDocsByModule } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'
import {
  clearAiApiKey,
  generateAiQuiz,
  loadAiSettings,
  saveAiSettings,
} from '../services/aiQuizService.js'
import { ExternalLinkIcon } from './Icons.jsx'

const QUESTION_COUNTS = [5, 10, 15, 20]
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced']

// Interactive panel that connects to Google Gemini or any OpenAI-compatible API
// to generate custom MCQ quizzes directly from any curriculum2 Markdown lesson.
export default function AiQuizGenerator({
  initialModuleId = '01_foundation',
  initialFilePath = '',
  onQuizGenerated,
}) {
  const [settings, setSettings] = useState(loadAiSettings)
  const [showKeyConfig, setShowKeyConfig] = useState(() => !loadAiSettings().apiKey)

  const [moduleId, setModuleId] = useState(
    LEARNING_MODULES.some((m) => m.id === initialModuleId)
      ? initialModuleId
      : '01_foundation',
  )

  const moduleDocs = useMemo(() => {
    const docs = getDocsByModule(moduleId)
    return docs.length > 0 ? docs : CURRICULUM_DOCS
  }, [moduleId])

  const [docPath, setDocPath] = useState(() => {
    if (initialFilePath && moduleDocs.some((d) => d.path === initialFilePath)) {
      return initialFilePath
    }
    return moduleDocs[0]?.path || ''
  })

  // Keep selected lesson synced when switching modules
  useEffect(() => {
    if (initialFilePath && moduleDocs.some((d) => d.path === initialFilePath)) {
      setDocPath(initialFilePath)
    } else if (!moduleDocs.some((d) => d.path === docPath)) {
      setDocPath(moduleDocs[0]?.path || '')
    }
  }, [moduleId, moduleDocs, initialFilePath, docPath])

  const [questionCount, setQuestionCount] = useState(10)
  const [difficulty, setDifficulty] = useState('Intermediate')
  const [customFocus, setCustomFocus] = useState('')
  const [loading, setLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [error, setError] = useState('')

  const updateSetting = (field, value) => {
    setSettings((prev) => {
      const next = { ...prev, [field]: value }
      saveAiSettings(next)
      return next
    })
  }

  const handleClearKey = () => {
    const cleared = clearAiApiKey()
    setSettings(cleared)
    setShowKeyConfig(true)
  }

  const selectedModule = LEARNING_MODULES.find((m) => m.id === moduleId)
  const selectedDoc = moduleDocs.find((d) => d.path === docPath) || moduleDocs[0]

  const handleGenerate = async (e) => {
    e.preventDefault()
    setError('')

    if (!settings.apiKey.trim()) {
      setShowKeyConfig(true)
      setError('Add your Gemini or OpenAI API key below to generate custom AI quizzes.')
      return
    }

    if (!selectedDoc) {
      setError('Please select a lesson first.')
      return
    }

    setLoading(true)
    setStatusMessage('Preparing request...')

    try {
      const generatedQuiz = await generateAiQuiz({
        settings,
        moduleId: selectedModule?.id || moduleId,
        moduleTitle: selectedModule?.title || moduleId,
        docPath: selectedDoc.path,
        lessonTitle: selectedDoc.title,
        questionCount,
        difficulty,
        customFocus,
        onStatus: setStatusMessage,
      })

      setStatusMessage('')
      onQuizGenerated(generatedQuiz)
    } catch (err) {
      setError(err.message || 'Failed to generate quiz. Please check your API key and try again.')
      setStatusMessage('')
    } finally {
      setLoading(false)
    }
  }

  const hasApiKey = Boolean(settings.apiKey.trim())

  return (
    <section className="rounded-3xl border border-indigo-200/80 bg-white p-5 shadow-xs sm:p-7">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-100">
            AI Quiz Generator
          </span>
          <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-slate-900">
            Generate Custom Quizzes from Any Lesson
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Reads the real Markdown lesson from GitHub and asks AI to generate fresh MCQs with explanations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowKeyConfig((prev) => !prev)}
          className={`inline-flex shrink-0 items-center justify-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            hasApiKey
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
          }`}
        >
          {hasApiKey
            ? `API Key Set (${settings.provider === 'gemini' ? 'Gemini' : 'OpenAI'})`
            : 'Configure AI API Key'}
        </button>
      </div>

      {/* Collapsible API Key & Provider Settings */}
      {showKeyConfig && (
        <div className="mt-5 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900">
                AI Provider Configuration
              </p>
              <p className="text-[11px] text-slate-500">
                Your API key is stored only in your browser’s <code>localStorage</code> and sent directly to the provider.
              </p>
            </div>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Get Gemini API Key
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Provider</span>
              <select
                value={settings.provider}
                onChange={(e) => updateSetting('provider', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                <option value="gemini">Google Gemini (Recommended)</option>
                <option value="openai">OpenAI / Compatible (OpenAI, Groq, Ollama)</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">API Key</span>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={settings.apiKey}
                  onChange={(e) => updateSetting('apiKey', e.target.value)}
                  placeholder={settings.provider === 'gemini' ? 'AIza...' : 'sk-...'}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                {hasApiKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    Clear
                  </button>
                )}
              </div>
            </label>
          </div>

          {settings.provider === 'gemini' ? (
            <label className="block max-w-sm">
              <span className="mb-1 block text-xs font-medium text-slate-700">Gemini Model</span>
              <input
                type="text"
                value={settings.geminiModel}
                onChange={(e) => updateSetting('geminiModel', e.target.value)}
                placeholder="gemini-2.5-flash"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </label>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-700">API Base URL</span>
                <input
                  type="url"
                  value={settings.openaiBaseUrl}
                  onChange={(e) => updateSetting('openaiBaseUrl', e.target.value)}
                  placeholder="https://api.openai.com/v1"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-700">Model Name</span>
                <input
                  type="text"
                  value={settings.openaiModel}
                  onChange={(e) => updateSetting('openaiModel', e.target.value)}
                  placeholder="gpt-4o-mini"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </label>
            </div>
          )}
        </div>
      )}

      {/* Quiz generation form */}
      <form onSubmit={handleGenerate} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              1. Choose Module
            </span>
            <select
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {LEARNING_MODULES.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  Module {mod.number}: {mod.title} ({mod.docCount} docs)
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              2. Choose Lesson
            </span>
            <select
              value={docPath}
              onChange={(e) => setDocPath(e.target.value)}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {moduleDocs.map((doc) => (
                <option key={doc.path} value={doc.path}>
                  {doc.section} — {doc.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              3. Number of Questions
            </span>
            <div className="flex flex-wrap gap-2">
              {QUESTION_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  disabled={loading}
                  onClick={() => setQuestionCount(count)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    questionCount === count
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {count} Qs
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              4. Difficulty
            </span>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((level) => (
                <button
                  key={level}
                  type="button"
                  disabled={loading}
                  onClick={() => setDifficulty(level)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    difficulty === level
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Optional Focus Prompt
          </span>
          <input
            type="text"
            value={customFocus}
            onChange={(e) => setCustomFocus(e.target.value)}
            disabled={loading}
            placeholder="e.g., Focus on practical commands, real-world scenarios, and common mistakes..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </label>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        <div className="flex flex-col items-start justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            {loading && statusMessage
              ? statusMessage
              : 'Generated quizzes are automatically saved locally under "My AI Quizzes".'}
          </p>

          <button
            type="submit"
            disabled={loading}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition sm:w-auto ${
              loading
                ? 'cursor-wait bg-indigo-400'
                : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            )}
            {loading ? 'Generating Quiz...' : `Generate ${questionCount} AI Questions`}
          </button>
        </div>
      </form>
    </section>
  )
}
