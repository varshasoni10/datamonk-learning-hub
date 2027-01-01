import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import LearningPathsPage from './pages/LearningPathsPage.jsx'
import DocsPage from './pages/DocsPage.jsx'
import AssessmentsPage from './pages/QuizzesPage.jsx'
import ProgressPage from './pages/ProgressPage.jsx'
import ComingSoonPage from './pages/ComingSoonPage.jsx'
import { useProgress } from './hooks/useProgress.js'

// Root application router.
export default function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const {
    completedPaths,
    isCompleted,
    toggleCompleted,
    quizAttempts,
    recordQuizAttempt,
    recentlyViewed,
    recordView,
    activityLog,
    profile,
    resetProgress,
  } = useProgress()

  const assessmentsElement = (
    <AssessmentsPage
      globalSearch={searchQuery}
      quizAttempts={quizAttempts}
      onRecordAttempt={recordQuizAttempt}
    />
  )

  return (
    <MainLayout searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <Routes>
        <Route path="/" element={<DashboardPage profile={profile} completedPaths={completedPaths} quizAttempts={quizAttempts} recentlyViewed={recentlyViewed} activityLog={activityLog} />} />
        <Route
          path="/paths"
          element={
            <LearningPathsPage
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              completedPaths={completedPaths}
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
              onRecordView={recordView}
            />
          }
        />
        <Route path="/assessments" element={assessmentsElement} />
        <Route path="/quizzes" element={assessmentsElement} />
        <Route
          path="/progress"
          element={
            <ProgressPage
              completedPaths={completedPaths}
              quizAttempts={quizAttempts}
              activityLog={activityLog}
              onToggleCompleted={toggleCompleted}
              onResetProgress={resetProgress}
            />
          }
        />
        <Route
          path="*"
          element={
            <ComingSoonPage
              milestoneLabel="404 · Not Found"
              title="Page not found"
              description="The page you visited does not exist. Return to the dashboard to continue learning."
            />
          }
        />
      </Routes>
    </MainLayout>
  )
}
