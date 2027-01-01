import { useState } from 'react'
import { Check, Download, ExternalLink } from 'lucide-react'
import {
  clearAiApiKey,
  loadAiSettings,
  saveAiSettings,
} from '../services/aiQuizService.js'

// GitBook-inspired pure-white Settings page.
export default function SettingsPage({
  profile,
  onUpdateProfile,
  completedPaths,
  quizAttempts,
  aiQuizzes,
  bookmarks,
  onClearAllData,
}) {
  const [name, setName] = useState(profile?.name || 'Learner')
  const [role, setRole] = useState(profile?.role || 'Engineering Track')
  const [profileSaved, setProfileSaved] = useState(false)

  const [aiSettings, setAiSettings] = useState(loadAiSettings)
  const [aiSaved, setAiSaved] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const handleSaveProfile = (e) => {
    e.preventDefault()
    onUpdateProfile({
      name: name.trim() || 'Learner',
      role: role.trim() || 'Engineering Track',
    })
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 1800)
  }

  const handleSaveAi = (e) => {
    e.preventDefault()
    saveAiSettings(aiSettings)
    setAiSaved(true)
    setTimeout(() => setAiSaved(false), 1800)
  }

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      completedPaths,
      quizAttempts,
      aiQuizzes,
      bookmarks,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'datamonk-learning-hub-data.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-3xl space-y-12">
      <div>
        <p className="eyebrow">Settings</p>
        <h2 className="mt-3 text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[42px]">
          Workspace preferences
        </h2>
        <p className="mt-3 text-[15.5px] text-[#525252]">
          Manage your profile, quiz builder API configuration, and local browser data.
        </p>
      </div>

      {/* Profile */}
      <form onSubmit={handleSaveProfile} className="space-y-5 border-t border-[#EFEFEC] pt-8">
        <div>
          <p className="eyebrow">01</p>
          <h3 className="mt-1.5 text-[20px] font-semibold text-[#111111]">Profile</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-medium text-[#525252]">Display name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E5E5E0] bg-white px-3.5 text-[14px] focus:border-[#111111] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-medium text-[#525252]">Track</span>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E5E5E0] bg-white px-3.5 text-[14px] focus:border-[#111111] focus:outline-none"
            />
          </label>
        </div>
        <button
          type="submit"
          className="inline-flex h-9.5 items-center gap-1.5 rounded-full bg-[#111111] px-5 text-[13px] font-medium text-white hover:bg-[#2A2A2A]"
        >
          {profileSaved && <Check className="h-3.5 w-3.5" />}
          {profileSaved ? 'Saved' : 'Save profile'}
        </button>
      </form>

      {/* API Config */}
      <form onSubmit={handleSaveAi} className="space-y-5 border-t border-[#EFEFEC] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="eyebrow">02</p>
            <h3 className="mt-1.5 text-[20px] font-semibold text-[#111111]">Quiz builder API</h3>
            <p className="mt-1 text-[13.5px] text-[#525252]">
              Stored locally in your browser&apos;s <code className="font-mono text-[12px]">localStorage</code>.
            </p>
          </div>
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#D95D24] hover:underline"
          >
            Get Gemini key
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-medium text-[#525252]">Provider</span>
            <select
              value={aiSettings.provider}
              onChange={(e) => setAiSettings((p) => ({ ...p, provider: e.target.value }))}
              className="h-10 w-full rounded-lg border border-[#E5E5E0] bg-white px-3 text-[14px] focus:border-[#111111] focus:outline-none"
            >
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI / Compatible</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12.5px] font-medium text-[#525252]">API key</span>
            <input
              type="password"
              value={aiSettings.apiKey}
              onChange={(e) => setAiSettings((p) => ({ ...p, apiKey: e.target.value }))}
              placeholder={aiSettings.provider === 'gemini' ? 'AIza...' : 'sk-...'}
              className="h-10 w-full rounded-lg border border-[#E5E5E0] bg-white px-3.5 text-[14px] focus:border-[#111111] focus:outline-none"
            />
          </label>
        </div>

        {aiSettings.provider === 'gemini' ? (
          <label className="block max-w-xs">
            <span className="mb-1.5 block text-[12.5px] font-medium text-[#525252]">Model</span>
            <input
              type="text"
              value={aiSettings.geminiModel}
              onChange={(e) => setAiSettings((p) => ({ ...p, geminiModel: e.target.value }))}
              className="h-10 w-full rounded-lg border border-[#E5E5E0] bg-white px-3.5 font-mono text-[12.5px] focus:border-[#111111] focus:outline-none"
            />
          </label>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-medium text-[#525252]">Base URL</span>
              <input
                type="url"
                value={aiSettings.openaiBaseUrl}
                onChange={(e) => setAiSettings((p) => ({ ...p, openaiBaseUrl: e.target.value }))}
                className="h-10 w-full rounded-lg border border-[#E5E5E0] bg-white px-3.5 font-mono text-[12.5px] focus:border-[#111111] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12.5px] font-medium text-[#525252]">Model name</span>
              <input
                type="text"
                value={aiSettings.openaiModel}
                onChange={(e) => setAiSettings((p) => ({ ...p, openaiModel: e.target.value }))}
                className="h-10 w-full rounded-lg border border-[#E5E5E0] bg-white px-3.5 font-mono text-[12.5px] focus:border-[#111111] focus:outline-none"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex h-9.5 items-center gap-1.5 rounded-full bg-[#111111] px-5 text-[13px] font-medium text-white hover:bg-[#2A2A2A]"
          >
            {aiSaved && <Check className="h-3.5 w-3.5" />}
            {aiSaved ? 'Saved' : 'Save API settings'}
          </button>
          <button
            type="button"
            onClick={() => setAiSettings(clearAiApiKey())}
            className="text-[13px] font-medium text-[#787875] hover:text-[#B91C1C]"
          >
            Remove stored key
          </button>
        </div>
      </form>

      {/* Local Data */}
      <section className="space-y-5 border-t border-[#EFEFEC] pt-8">
        <div>
          <p className="eyebrow">03</p>
          <h3 className="mt-1.5 text-[20px] font-semibold text-[#111111]">Local data</h3>
        </div>

        <div className="gb-card flex flex-wrap items-center justify-between gap-3 p-5 text-[13.5px] text-[#525252] tabular-nums">
          <p>
            {completedPaths.length} docs · {quizAttempts.length} attempts · {bookmarks.length} saved · {aiQuizzes.length} custom
          </p>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[12.5px] font-medium text-[#111111] ring-1 ring-[#E5E5E0] hover:bg-[#F4F4F2]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13.5px] text-[#787875]">
            Delete all completed docs, attempts, bookmarks, and saved quizzes.
          </p>
          {confirmClear ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAllData()
                  setConfirmClear(false)
                }}
                className="h-9 rounded-full bg-[#B91C1C] px-4 text-[12.5px] font-medium text-white"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-9 rounded-full bg-[#F4F4F2] px-4 text-[12.5px] font-medium text-[#111111]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex h-9 items-center rounded-full bg-[#FEF2F2] px-4 text-[12.5px] font-medium text-[#B91C1C] hover:bg-[#FEE2E2]"
            >
              Clear all data
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
