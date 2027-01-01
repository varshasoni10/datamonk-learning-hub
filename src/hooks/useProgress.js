import { useCallback, useEffect, useState } from 'react'

const COMPLETED_KEY = 'datamonk_completed_topics'
const QUIZ_ATTEMPTS_KEY = 'datamonk_quiz_attempts'
const AI_QUIZZES_KEY = 'datamonk_ai_quizzes'
const BOOKMARKS_KEY = 'datamonk_bookmarks'
const RECENT_DOCS_KEY = 'datamonk_recent_docs'
const ACTIVITY_KEY = 'datamonk_activity_log'
const PROFILE_KEY = 'datamonk_profile'

const DEFAULT_PROFILE = {
  name: 'Learner',
  role: 'Engineering Track',
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : fallback
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

// Unified local persistence hook preserving existing completed docs, quiz attempts,
// and AI-generated quizzes while adding bookmarks, recent views, activity log, and profile.
export function useProgress() {
  const [completedPaths, setCompletedPaths] = useState(() => {
    const val = loadJson(COMPLETED_KEY, [])
    return Array.isArray(val) ? val : []
  })

  const [quizAttempts, setQuizAttempts] = useState(() => {
    const val = loadJson(QUIZ_ATTEMPTS_KEY, [])
    return Array.isArray(val) ? val : []
  })

  const [aiQuizzes, setAiQuizzes] = useState(() => {
    const val = loadJson(AI_QUIZZES_KEY, [])
    return Array.isArray(val) ? val : []
  })

  const [bookmarks, setBookmarks] = useState(() => {
    const val = loadJson(BOOKMARKS_KEY, [])
    return Array.isArray(val) ? val : []
  })

  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    const val = loadJson(RECENT_DOCS_KEY, [])
    return Array.isArray(val) ? val : []
  })

  const [activityLog, setActivityLog] = useState(() => {
    const val = loadJson(ACTIVITY_KEY, [])
    return Array.isArray(val) ? val : []
  })

  const [profile, setProfile] = useState(() => ({
    ...DEFAULT_PROFILE,
    ...loadJson(PROFILE_KEY, DEFAULT_PROFILE),
  }))

  useEffect(() => saveJson(COMPLETED_KEY, completedPaths), [completedPaths])
  useEffect(() => saveJson(QUIZ_ATTEMPTS_KEY, quizAttempts), [quizAttempts])
  useEffect(() => saveJson(AI_QUIZZES_KEY, aiQuizzes), [aiQuizzes])
  useEffect(() => saveJson(BOOKMARKS_KEY, bookmarks), [bookmarks])
  useEffect(() => saveJson(RECENT_DOCS_KEY, recentlyViewed), [recentlyViewed])
  useEffect(() => saveJson(ACTIVITY_KEY, activityLog), [activityLog])
  useEffect(() => saveJson(PROFILE_KEY, profile), [profile])

  const pushActivity = useCallback((entry) => {
    setActivityLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        ...entry,
      },
      ...prev,
    ].slice(0, 60))
  }, [])

  const isCompleted = useCallback(
    (path) => completedPaths.includes(path),
    [completedPaths],
  )

  const toggleCompleted = useCallback(
    (path, meta = null) => {
      setCompletedPaths((prev) => {
        const alreadyDone = prev.includes(path)
        if (!alreadyDone) {
          pushActivity({
            type: 'doc_completed',
            title: meta?.title || path.split('/').pop(),
            subtitle: meta?.moduleId || 'curriculum2',
            path,
          })
          return [...prev, path]
        }
        return prev.filter((item) => item !== path)
      })
    },
    [pushActivity],
  )

  const isBookmarked = useCallback(
    (path) => bookmarks.includes(path),
    [bookmarks],
  )

  const toggleBookmark = useCallback(
    (path, meta = null) => {
      setBookmarks((prev) => {
        const exists = prev.includes(path)
        if (!exists) {
          pushActivity({
            type: 'bookmark_added',
            title: meta?.title || path.split('/').pop(),
            subtitle: meta?.moduleId || 'curriculum2',
            path,
          })
          return [path, ...prev]
        }
        return prev.filter((item) => item !== path)
      })
    },
    [pushActivity],
  )

  const recordView = useCallback((doc) => {
    if (!doc?.path) return
    const now = new Date().toISOString()
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((item) => item.path !== doc.path)
      return [
        {
          path: doc.path,
          title: doc.title,
          moduleId: doc.moduleId,
          section: doc.section,
          viewedAt: now,
        },
        ...filtered,
      ].slice(0, 12)
    })
  }, [])

  const recordQuizAttempt = useCallback(
    (attempt) => {
      const submittedAt = new Date().toISOString()
      setQuizAttempts((prev) => [{ ...attempt, submittedAt }, ...prev])
      pushActivity({
        type: 'quiz_submitted',
        title: attempt.quizTitle,
        subtitle: `${attempt.score}/${attempt.total} (${attempt.percent}%)`,
        moduleId: attempt.moduleId,
        quizId: attempt.quizId,
      })
    },
    [pushActivity],
  )

  const saveAiQuiz = useCallback(
    (quiz) => {
      setAiQuizzes((prev) => [quiz, ...prev])
      pushActivity({
        type: 'ai_quiz_created',
        title: quiz.title,
        subtitle: `${quiz.questions.length} AI questions`,
        moduleId: quiz.moduleId,
        quizId: quiz.id,
      })
    },
    [pushActivity],
  )

  const deleteAiQuiz = useCallback((quizId) => {
    setAiQuizzes((prev) => prev.filter((q) => q.id !== quizId))
  }, [])

  const updateProfile = useCallback((patch) => {
    setProfile((prev) => ({ ...prev, ...patch }))
  }, [])

  const resetProgress = useCallback(() => {
    setCompletedPaths([])
    setQuizAttempts([])
    setActivityLog([])
    setRecentlyViewed([])
  }, [])

  const clearAllData = useCallback(() => {
    setCompletedPaths([])
    setQuizAttempts([])
    setAiQuizzes([])
    setBookmarks([])
    setRecentlyViewed([])
    setActivityLog([])
  }, [])

  return {
    completedPaths,
    isCompleted,
    toggleCompleted,
    quizAttempts,
    recordQuizAttempt,
    aiQuizzes,
    saveAiQuiz,
    deleteAiQuiz,
    bookmarks,
    isBookmarked,
    toggleBookmark,
    recentlyViewed,
    recordView,
    activityLog,
    profile,
    updateProfile,
    resetProgress,
    clearAllData,
  }
}
