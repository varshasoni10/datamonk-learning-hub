import { useCallback, useEffect, useState } from 'react'

const COMPLETED_KEY = 'datamonk_completed_topics'
const QUIZ_ATTEMPTS_KEY = 'datamonk_quiz_attempts'
const AI_QUIZZES_KEY = 'datamonk_ai_quizzes'

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : fallback
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

// Reusable hook that persists completed docs, quiz attempts, and AI-generated quizzes in localStorage.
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

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_KEY, JSON.stringify(completedPaths))
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [completedPaths])

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_ATTEMPTS_KEY, JSON.stringify(quizAttempts))
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [quizAttempts])

  useEffect(() => {
    try {
      localStorage.setItem(AI_QUIZZES_KEY, JSON.stringify(aiQuizzes))
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [aiQuizzes])

  const isCompleted = useCallback(
    (path) => completedPaths.includes(path),
    [completedPaths],
  )

  const toggleCompleted = useCallback((path) => {
    setCompletedPaths((prev) =>
      prev.includes(path) ? prev.filter((item) => item !== path) : [...prev, path],
    )
  }, [])

  const recordQuizAttempt = useCallback((attempt) => {
    setQuizAttempts((prev) => [
      {
        ...attempt,
        submittedAt: new Date().toISOString(),
      },
      ...prev,
    ])
  }, [])

  const saveAiQuiz = useCallback((quiz) => {
    setAiQuizzes((prev) => [quiz, ...prev])
  }, [])

  const deleteAiQuiz = useCallback((quizId) => {
    setAiQuizzes((prev) => prev.filter((q) => q.id !== quizId))
  }, [])

  const resetProgress = useCallback(() => {
    setCompletedPaths([])
    setQuizAttempts([])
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
    resetProgress,
  }
}
