import { RAW_BASE_URL } from '../data/curriculumCatalog.js'

const SETTINGS_KEY = 'datamonk_ai_settings'

export const DEFAULT_AI_SETTINGS = {
  provider: 'gemini', // 'gemini' | 'openai'
  apiKey: '',
  geminiModel: 'gemini-2.5-flash',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiModel: 'gpt-4o-mini',
}

export function loadAiSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return { ...DEFAULT_AI_SETTINGS }
    return { ...DEFAULT_AI_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_AI_SETTINGS }
  }
}

export function saveAiSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage errors
  }
}

export function clearAiApiKey() {
  const current = loadAiSettings()
  const updated = { ...current, apiKey: '' }
  saveAiSettings(updated)
  return updated
}

// Fetch the lesson Markdown content from GitHub and trim if very large.
async function fetchLessonText(docPath) {
  const url = `${RAW_BASE_URL}${encodeURI(docPath)}`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Could not fetch lesson markdown (HTTP ${res.status}).`)
  }
  const text = await res.text()
  const maxChars = 14000
  return text.length > maxChars ? `${text.slice(0, maxChars)}\n\n[Truncated for length]` : text
}

function buildQuizPrompt({ moduleTitle, lessonTitle, lessonContent, questionCount, difficulty, customFocus }) {
  const focusLine = customFocus?.trim()
    ? `Additional focus requested by learner: ${customFocus.trim()}`
    : 'Cover the most important concepts, commands, patterns, and edge cases from the lesson.'

  return [
    `You are an expert technical educator creating a multiple-choice quiz for the DataMonk Learning Hub.`,
    `Module: ${moduleTitle}`,
    `Lesson: ${lessonTitle}`,
    `Difficulty: ${difficulty}`,
    `Number of questions: EXACTLY ${questionCount}`,
    focusLine,
    '',
    'Rules:',
    `- Generate EXACTLY ${questionCount} distinct, high-quality MCQ questions grounded in the lesson below.`,
    '- Each question must have exactly 4 plausible, clear answer choices.',
    '- Exactly one choice is correct; `correctIndex` must be an integer 0, 1, 2, or 3.',
    '- Keep explanations concise (1-2 sentences) and educational.',
    '- Vary the position of `correctIndex` across questions.',
    '- Return ONLY valid JSON matching this exact schema (no markdown fences, no commentary):',
    '{"title":"Short quiz title","description":"One-sentence quiz summary","questions":[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."}]}',
    '',
    '--- LESSON CONTENT ---',
    lessonContent,
  ].join('\n')
}

// Clean up any accidental code fences and strictly validate the generated quiz JSON.
function parseAndValidateQuizJson(rawText, meta) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  let parsed
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error('The AI response was not valid JSON. Please try generating again.')
  }

  const rawQuestions = Array.isArray(parsed?.questions) ? parsed.questions : []
  if (rawQuestions.length === 0) {
    throw new Error('The AI returned zero questions. Please try again.')
  }

  const questions = rawQuestions
    .filter(
      (q) =>
        typeof q?.question === 'string' &&
        q.question.trim() &&
        Array.isArray(q?.options) &&
        q.options.length === 4 &&
        Number.isInteger(q?.correctIndex) &&
        q.correctIndex >= 0 &&
        q.correctIndex <= 3 &&
        typeof q?.explanation === 'string' &&
        q.explanation.trim(),
    )
    .map((q, index) => ({
      id: `${meta.quizId}-q${index + 1}`,
      question: q.question.trim(),
      options: q.options.map((opt) => String(opt).trim()),
      correctIndex: q.correctIndex,
      explanation: q.explanation.trim(),
    }))

  if (questions.length === 0) {
    throw new Error('Generated questions did not match the expected 4-option MCQ format.')
  }

  return {
    id: meta.quizId,
    moduleId: meta.moduleId,
    topicLabel: meta.lessonTitle,
    title: typeof parsed.title === 'string' && parsed.title.trim()
      ? parsed.title.trim()
      : `${meta.lessonTitle} (AI Quiz)`,
    description: typeof parsed.description === 'string' && parsed.description.trim()
      ? parsed.description.trim()
      : `${meta.difficulty} AI-generated quiz based on ${meta.lessonTitle}.`,
    difficulty: meta.difficulty,
    sourcePath: meta.docPath,
    isAiGenerated: true,
    createdAt: new Date().toISOString(),
    questions,
  }
}

async function callGemini({ apiKey, model, prompt }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model || 'gemini-2.5-flash',
  )}:generateContent?key=${encodeURIComponent(apiKey)}`

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    }),
  })

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    const message = errBody?.error?.message || `Gemini API returned HTTP ${res.status}.`
    throw new Error(message)
  }

  const data = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) {
    throw new Error('Gemini API returned an empty response.')
  }
  return text
}

async function callOpenAiCompatible({ apiKey, baseUrl, model, prompt }) {
  const cleanBase = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')
  const endpoint = `${cleanBase}/chat/completions`

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      temperature: 0.5,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You output strictly valid JSON MCQ quiz objects with no extra text.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  })

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    const message = errBody?.error?.message || `API returned HTTP ${res.status}.`
    throw new Error(message)
  }

  const data = await res.json()
  const text = data?.choices?.[0]?.message?.content
  if (!text) {
    throw new Error('AI API returned an empty response.')
  }
  return text
}

// High-level function used by AiQuizGenerator to fetch a real curriculum2 lesson
// and generate a validated MCQ quiz using the user's configured AI provider.
export async function generateAiQuiz({
  settings,
  moduleId,
  moduleTitle,
  docPath,
  lessonTitle,
  questionCount,
  difficulty,
  customFocus,
  onStatus,
}) {
  if (!settings?.apiKey?.trim()) {
    throw new Error('Please enter your AI API key first.')
  }

  onStatus?.(`Reading "${lessonTitle}" from GitHub...`)
  const lessonContent = await fetchLessonText(docPath)

  const prompt = buildQuizPrompt({
    moduleTitle,
    lessonTitle,
    lessonContent,
    questionCount,
    difficulty,
    customFocus,
  })

  onStatus?.(
    `Generating ${questionCount} ${difficulty.toLowerCase()} questions with ${
      settings.provider === 'gemini' ? 'Google Gemini' : 'OpenAI-compatible AI'
    }...`,
  )

  const rawText =
    settings.provider === 'gemini'
      ? await callGemini({
          apiKey: settings.apiKey.trim(),
          model: settings.geminiModel,
          prompt,
        })
      : await callOpenAiCompatible({
          apiKey: settings.apiKey.trim(),
          baseUrl: settings.openaiBaseUrl,
          model: settings.openaiModel,
          prompt,
        })

  const quizId = `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  return parseAndValidateQuizJson(rawText, {
    quizId,
    moduleId,
    lessonTitle,
    difficulty,
    docPath,
  })
}
