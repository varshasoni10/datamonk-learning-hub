import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DocsPage from './pages/DocsPage.jsx'
import QuizzesPage from './pages/QuizzesPage.jsx'
import ComingSoonPage from './pages/ComingSoonPage.jsx'
import { useProgress } from './hooks/useProgress.js'

// Root application component defining routes inside the shared MainLayout.
export default function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const {
    completedPaths,
    isCompleted,
    toggleCompleted,
    quizAttempts,
    recordQuizAttempt,
    aiQuizzes,
    saveAiQuiz,
    deleteAiQuiz,
  } = useProgress()

  return (
    <MainLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              completedPaths={completedPaths}
              quizAttempts={quizAttempts}
            />
          }
        />
        <Route
          path="/docs"
          element={
            <DocsPage
              globalSearch={searchQuery}
              isCompleted={isCompleted}
              onToggleCompleted={toggleCompleted}
            />
          }
        />
        <Route
          path="/quizzes"
          element={
            <QuizzesPage
              globalSearch={searchQuery}
              quizAttempts={quizAttempts}
              aiQuizzes={aiQuizzes}
              onRecordAttempt={recordQuizAttempt}
              onSaveAiQuiz={saveAiQuiz}
              onDeleteAiQuiz={deleteAiQuiz}
            />
          }
        />
        <Route
          path="/progress"
          element={
            <ComingSoonPage
              milestoneLabel="Upcoming Milestone · Step 4"
              title="Progress Dashboard"
              description="Track completed topics, module-by-module reading progress, and quiz performance using browser localStorage."
              highlights={[
                'Overall completion percentage across all 9 modules',
                'Quiz score history and accuracy breakdown',
                'Reset or export learning progress anytime',
              ]}
            />
          }
        />
        <Route
          path="*"
          element={
            <ComingSoonPage
              milestoneLabel="404 · Not Found"
              title="Page not found"
              description="The route you visited does not exist yet. Return to the dashboard to browse available learning modules."
            />
          }
        />
      </Routes>
    </MainLayout>
  )
}
