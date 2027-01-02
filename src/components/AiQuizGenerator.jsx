import { useEffect, useMemo, useState } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'
import { CURRICULUM_DOCS, getDocsByModule } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES } from '../data/curriculumData.js'
import {
  clearAiApiKey,
  generateAiQuiz,
  loadAiSettings,
  saveAiSettings,
} from '../services/aiQuizService.js'

const QUESTION_COUNTS = [5, 10, 15, 20]
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced']

// GitBook-styled quiz builder preserving full Gemini & OpenAI-compatible integration.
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
      setError('Add a Gemini or OpenAI-compatible API key below first.')
      return
    }
    if (!selectedDoc) {
      setError('Select a chapter first.')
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
      setError(err.message || 'Failed to generate quiz. Check your API key and retry.')
      setStatusMessage('')
    } finally {
      setLoading(false)
    }
  }

  const hasApiKey = Boolean(settings.apiKey.trim())

  return (
    <section className="gb-card p-7 sm:p-8">
      <div className="flex flex-col gap-3 border-b border-[#E5E7EB] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="eyebrow">Builder</p>
          <h3 className="mt-1.5 text-[20px] font-semibold tracking-[-0.015em] text-[#1F2937]">
            Generate questions from a chapter
          </h3>
          <p className="mt-1 text-[13.5px] text-[#4B5563]">
            Reads the live Markdown guide and creates 5–20 grounded multiple-choice questions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowKeyConfig((prev) => !prev)}
          className={`inline-flex h-8.5 shrink-0 items-center rounded-full px-3.5 text-[12px] font-medium transition ${
            hasApiKey
              ? 'bg-[#F3F4F6] text-[#111827]'
              : 'bg-white text-[#1F2937] ring-1 ring-[#D1D5DB] hover:bg-[#F3F4F6]'
          }`}
        >
          {hasApiKey
            ? `Key set (${settings.provider === 'gemini' ? 'Gemini' : 'OpenAI'})`
            : 'Configure API key'}
        </button>
      </div>

      {showKeyConfig && (
        <div className="mt-5 space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12.5px] text-[#4B5563]">
              Stored only in your browser&apos;s <code className="font-mono text-[11.5px]">localStorage</code>.
            </p>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#111827] hover:underline"
            >
              Get Gemini key
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[12px] font-medium text-[#4B5563]">Provider</span>
              <select
                value={settings.provider}
                onChange={(e) => updateSetting('provider', e.target.value)}
                className="h-9 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13px] focus:border-[#1F2937] focus:outline-none"
              >
                <option value="gemini">Google Gemini</option>
                <option value="openai">OpenAI / Compatible (OpenAI, Groq, Ollama)</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[12px] font-medium text-[#4B5563]">API key</span>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={settings.apiKey}
                  onChange={(e) => updateSetting('apiKey', e.target.value)}
                  placeholder={settings.provider === 'gemini' ? 'AIza...' : 'sk-...'}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13px] focus:border-[#1F2937] focus:outline-none"
                />
                {hasApiKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="h-9 rounded-full bg-[#F3F4F6] px-3 text-[12px] font-medium text-[#4B5563] hover:text-[#B91C1C]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </label>
          </div>

          {settings.provider === 'gemini' ? (
            <label className="block max-w-xs">
              <span className="mb-1 block text-[12px] font-medium text-[#4B5563]">Model</span>
              <input
                type="text"
                value={settings.geminiModel}
                onChange={(e) => updateSetting('geminiModel', e.target.value)}
                className="h-9 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 font-mono text-[12px] focus:border-[#1F2937] focus:outline-none"
              />
            </label>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[12px] font-medium text-[#4B5563]">Base URL</span>
                <input
                  type="url"
                  value={settings.openaiBaseUrl}
                  onChange={(e) => updateSetting('openaiBaseUrl', e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 font-mono text-[12px] focus:border-[#1F2937] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[12px] font-medium text-[#4B5563]">Model name</span>
                <input
                  type="text"
                  value={settings.openaiModel}
                  onChange={(e) => updateSetting('openaiModel', e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 font-mono text-[12px] focus:border-[#1F2937] focus:outline-none"
                />
              </label>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleGenerate} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[#4B5563]">Module</span>
            <select
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              disabled={loading}
              className="h-9.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] focus:border-[#1F2937] focus:outline-none"
            >
              {LEARNING_MODULES.map((mod) => (
                <option key={mod.id} value={mod.id}>
                  {mod.number} · {mod.title} ({mod.docCount})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[#4B5563]">Chapter</span>
            <select
              value={docPath}
              onChange={(e) => setDocPath(e.target.value)}
              disabled={loading}
              className="h-9.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] focus:border-[#1F2937] focus:outline-none"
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
            <span className="mb-1.5 block text-[12px] font-medium text-[#4B5563]">Questions</span>
            <div className="flex flex-wrap gap-1.5">
              {QUESTION_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  disabled={loading}
                  onClick={() => setQuestionCount(count)}
                  className={`h-8.5 rounded-full px-4 tabular-nums text-[12.5px] font-medium transition ${
                    questionCount === count
                      ? 'bg-[#1F2937] text-white'
                      : 'bg-white text-[#4B5563] ring-1 ring-[#D1D5DB] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[12px] font-medium text-[#4B5563]">Difficulty</span>
            <div className="flex flex-wrap gap-1.5">
              {DIFFICULTIES.map((level) => (
                <button
                  key={level}
                  type="button"
                  disabled={loading}
                  onClick={() => setDifficulty(level)}
                  className={`h-8.5 rounded-full px-4 text-[12.5px] font-medium transition ${
                    difficulty === level
                      ? 'bg-[#1F2937] text-white'
                      : 'bg-white text-[#4B5563] ring-1 ring-[#D1D5DB] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-[12px] font-medium text-[#4B5563]">
            Focus note <span className="font-normal text-[#6B7280]">(optional)</span>
          </span>
          <input
            type="text"
            value={customFocus}
            onChange={(e) => setCustomFocus(e.target.value)}
            disabled={loading}
            placeholder="e.g., CLI flags, trade-offs, common errors..."
            className="h-9.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3 text-[13.5px] placeholder:text-[#9CA3AF] focus:border-[#1F2937] focus:outline-none"
          />
        </label>

        {error && (
          <div className="rounded-lg border border-[#F5C2C2] bg-[#FEF2F2] px-4 py-2.5 text-[13px] text-[#991B1B]">
            {error}
          </div>
        )}

        <div className="flex flex-col items-start justify-between gap-3 pt-1 sm:flex-row sm:items-center">
          <p className="text-[12.5px] text-[#6B7280]">
            {loading && statusMessage ? statusMessage : 'Saved automatically after generation.'}
          </p>
          <button
            type="submit"
            disabled={loading}
            className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-6 text-[13.5px] font-medium text-white transition sm:w-auto ${
              loading ? 'cursor-wait bg-[#4B5563]' : 'bg-[#1F2937] hover:bg-[#374151]'
            }`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Generating...' : `Generate ${questionCount} questions`}
          </button>
        </div>
      </form>
    </section>
  )
}
