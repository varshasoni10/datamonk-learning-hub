// Helpers for assessment metadata (difficulty, duration, time limits)
// and Markdown heading extraction for the Documentation Table of Contents.

const DIFFICULTY_BY_QUIZ_ID = {
  'linux-basics': 'Beginner',
  'git-docker': 'Intermediate',
  'sqlite-cloud': 'Beginner',
  'python-fastapi': 'Intermediate',
  'data-engineering': 'Advanced',
  'genai-foundations': 'Intermediate',
  'cybersecurity-core': 'Intermediate',
  'iot-overview': 'Beginner',
  'genai-apps': 'Advanced',
  'devops-iac': 'Intermediate',
  'career-prep': 'Beginner',
}

export function getAssessmentMeta(quiz) {
  const questionCount = quiz?.questions?.length || 0
  const difficulty = quiz?.difficulty || DIFFICULTY_BY_QUIZ_ID[quiz?.id] || 'Intermediate'
  const estimatedMinutes = Math.max(2, Math.ceil(questionCount * 1.5))
  const timeLimitSeconds = estimatedMinutes * 60
  return { questionCount, difficulty, estimatedMinutes, timeLimitSeconds }
}

export function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

// Extracts h2 and h3 headings from Markdown while ignoring fenced code blocks.
export function extractTocHeadings(markdown) {
  if (!markdown) return []
  const lines = markdown.split('\n')
  const headings = []
  let inCodeFence = false

  for (const rawLine of lines) {
    const trimmed = rawLine.trim()
    if (trimmed.startsWith('```')) {
      inCodeFence = !inCodeFence
      continue
    }
    if (inCodeFence) continue

    const match = trimmed.match(/^(#{2,3})\s+(.+)$/)
    if (!match) continue

    const level = match[1].length
    const cleanText = match[2]
      .replace(/#+\s*$/, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[`*_~]/g, '')
      .trim()

    if (!cleanText) continue
    headings.push({
      level,
      text: cleanText,
      id: slugifyHeading(cleanText),
    })
  }
  return headings
}

export function formatRelativeTime(iso) {
  if (!iso) return ''
  try {
    const diffMs = Date.now() - new Date(iso).getTime()
    const mins = Math.floor(diffMs / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}

export function formatClock(seconds) {
  const safe = Math.max(0, seconds)
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
