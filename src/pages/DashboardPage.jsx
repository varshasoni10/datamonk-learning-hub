import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Compass,
  Terminal,
} from 'lucide-react'
import PathBadge from '../components/PathBadge.jsx'
import { CURRICULUM_DOCS } from '../data/curriculumCatalog.js'
import { LEARNING_MODULES, REPO_INFO } from '../data/curriculumData.js'
import { QUIZZES } from '../data/quizData.js'

const HOW_IT_WORKS = [
  {
    title: 'Learn',
    description:
      'Follow 9 structured paths and 179 curated Markdown guides — from Linux and Git foundations through data pipelines, DevOps, and generative AI.',
    Icon: BookOpen,
    ring: 'border-[#CE973E]/60 bg-[#FBF6EC] text-[#A9792B]',
  },
  {
    title: 'Build',
    description:
      'Run terminal commands locally, write Python APIs and SQL pipelines, containerize services, and reinforce every chapter by building real workflows.',
    Icon: Terminal,
    ring: 'border-gray-800/30 bg-gray-100 text-[#111827]',
  },
  {
    title: 'Verify',
    description:
      'Test your understanding with short timed assessments, review detailed answer explanations, and track your completion across every track.',
    Icon: CheckCircle2,
    ring: 'border-[#CE973E]/60 bg-[#FBF6EC] text-[#A9792B]',
  },
]

// Odin-inspired homepage cadence tailored for DataMonk Learning Hub:
// alternating white -> gray-50 -> gray-100 -> gradient bands in DataMonk's
// black (#111827), charcoal (#1F2937), warm gold (#A9792B / #CE973E), and white palette.
export default function DashboardPage({
  profile,
  completedPaths = [],
  quizAttempts = [],
  recentlyViewed = [],
  activityLog = [],
}) {
  const totalDocs = REPO_INFO.totalMarkdownFiles
  const completedDocsCount = completedPaths.length
  const overallPercent = totalDocs > 0 ? Math.round((completedDocsCount / totalDocs) * 100) : 0

  const modulesWithProgress = useMemo(() => {
    return LEARNING_MODULES.map((mod) => {
      const done = CURRICULUM_DOCS.filter(
        (d) => d.moduleId === mod.id && completedPaths.includes(d.path),
      ).length
      const pct = mod.docCount > 0 ? Math.round((done / mod.docCount) * 100) : 0
      return { ...mod, done, pct }
    })
  }, [completedPaths])

  const attemptedQuizIds = useMemo(
    () => new Set(quizAttempts.map((a) => a.quizId)),
    [quizAttempts],
  )

  const nextQuiz = useMemo(
    () => QUIZZES.find((q) => !attemptedQuizIds.has(q.id)) || QUIZZES[0] || null,
    [attemptedQuizIds],
  )

  const pendingAssessmentsCount = QUIZZES.filter((q) => !attemptedQuizIds.has(q.id)).length

  const continueDoc = useMemo(() => {
    if (recentlyViewed.length > 0) return recentlyViewed[0]
    return CURRICULUM_DOCS.find((d) => d.moduleId === '01_foundation') || CURRICULUM_DOCS[0]
  }, [recentlyViewed])

  const avgScore =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((sum, a) => sum + a.percent, 0) / quizAttempts.length)
      : null

  const greetingSuffix =
    profile?.name && profile.name !== 'Learner' ? ` · Welcome back, ${profile.name}` : ''

  const continueUrl = continueDoc
    ? continueDoc.moduleId && continueDoc.moduleId !== '00_general'
      ? `/docs?module=${encodeURIComponent(continueDoc.moduleId)}&file=${encodeURIComponent(continueDoc.path)}`
      : `/docs?file=${encodeURIComponent(continueDoc.path)}`
    : '/docs?module=01_foundation'

  const highlights = [
    {
      title: recentlyViewed.length > 0 ? `Resume: ${continueDoc.title}` : 'Start with Foundations',
      description:
        recentlyViewed.length > 0
          ? 'Pick up right where you left off in the documentation reader and keep your momentum going.'
          : 'Begin with Linux, Git internals, SQLite, Docker, and cloud fundamentals before branching into specialized tracks.',
      to: continueUrl,
      Icon: Compass,
      iconStyle: 'bg-[#FBF6EC] text-[#A9792B] ring-[#CE973E]/40',
    },
    {
      title: nextQuiz ? `Next check: ${nextQuiz.title}` : 'Practice assessments',
      description: `${pendingAssessmentsCount} assessment${pendingAssessmentsCount === 1 ? '' : 's'} remaining across the curriculum with instant explanations after every submission.`,
      to: nextQuiz ? `/assessments?module=${nextQuiz.moduleId}&quiz=${nextQuiz.id}` : '/assessments',
      Icon: ClipboardCheck,
      iconStyle: 'bg-gray-100 text-[#111827] ring-gray-300',
    },
    {
      title: 'Track your mastery locally',
      description: `${completedDocsCount} of ${totalDocs} guides completed (${overallPercent}%). ${activityLog.length} recent learning events logged privately in your browser.`,
      to: '/progress',
      Icon: Activity,
      iconStyle: 'bg-gray-100 text-[#111827] ring-gray-300',
    },
    {
      title: 'Open technical curriculum',
      description:
        'Browse 179 hands-on guides with formatted code blocks, chapter search, reading progress tracking, and direct links to the source repository.',
      to: '/docs',
      Icon: Code2,
      iconStyle: 'bg-[#FBF6EC] text-[#A9792B] ring-[#CE973E]/40',
    },
  ]

  return (
    <div className="w-full">
      {/* 1. Hero Section — Pure white surface + gold headline highlight + bespoke isometric banner */}
      <section className="w-full bg-white pt-8 sm:pt-12">
        <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
          {greetingSuffix && (
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#A9792B]">
              DataMonk Learning Hub{greetingSuffix}
            </p>
          )}

          <h1 className="text-4xl font-medium leading-[1.12] tracking-tight text-gray-800 sm:text-5xl lg:text-[58px]">
            Your Path in{' '}
            <span className="text-[#A9792B]">Data, AI &amp; Engineering</span>
            <span className="mt-1 block">Starts Here</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-gray-500 sm:text-lg">
            A structured, hands-on curriculum covering Linux, Python, data pipelines, DevOps, security, and generative AI.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link to="/paths" className="odin-btn odin-btn-secondary w-full px-7 py-3 text-base sm:w-auto">
              View Full Curriculum
            </Link>
            <Link
              to={continueUrl}
              className="odin-btn odin-btn-primary w-full px-7 py-3 text-base sm:w-auto"
            >
              {recentlyViewed.length > 0 ? 'Resume Learning' : 'Start Foundations'}
            </Link>
          </div>
        </div>

        {/* Full-width DataMonk isometric illustration flush against the bottom of the white hero */}
        <div className="mx-auto mt-3 max-w-[1280px] px-2 sm:mt-4 sm:px-6">
          <img
            src="/hero-banner.png"
            alt="DataMonk learning journey from coding laptop to databases, cloud servers, and neural networks"
            className="mx-auto block h-auto w-full object-contain mix-blend-multiply"
          />
        </div>
      </section>

      {/* 2. How It Works — Soft #F9FAFB band, 3 flat borderless columns */}
      <section className="w-full border-t border-gray-200/60 bg-[#F9FAFB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-medium tracking-tight text-gray-800">
              How it works
            </h2>
            <p className="mt-4 text-base leading-relaxed text-gray-600 sm:text-lg">
              Skip scattered tutorials and guesswork. Move cleanly through curated technical docs, build real projects locally, and verify every concept as you go.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-10 text-center md:grid-cols-3 md:gap-8">
            {HOW_IT_WORKS.map(({ title, description, Icon, ring }) => (
              <div key={title} className="flex flex-col items-center px-2">
                <div
                  className={`flex h-28 w-28 items-center justify-center rounded-full border-2 shadow-xs sm:h-32 sm:w-32 ${ring}`}
                >
                  <Icon className="h-12 w-12 sm:h-14 sm:w-14" strokeWidth={1.5} />
                </div>
                <h3 className="mt-7 text-xl font-medium text-gray-800">{title}</h3>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-gray-600 sm:text-[15px]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. What You'll Explore — #F3F4F6 band, crisp 3x3 grid of all 9 DataMonk Path cards */}
      <section className="w-full bg-[#F3F4F6] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <h2 className="text-center text-3xl font-medium tracking-tight text-gray-800">
            What you&apos;ll explore
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {modulesWithProgress.map((mod) => (
              <Link
                key={mod.id}
                to={`/docs?module=${mod.id}`}
                className="group flex flex-col items-center rounded-lg border border-gray-200/80 bg-white px-6 py-8 text-center shadow-sm transition-shadow hover:shadow-md"
              >
                <PathBadge moduleId={mod.id} size={108} />
                <h3 className="mt-5 text-lg font-semibold text-gray-800 transition-colors group-hover:text-[#A9792B]">
                  {mod.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-gray-500 tabular-nums">
                  {mod.docCount} Guides · {mod.estimatedHours}
                </p>

                {mod.done > 0 && (
                  <div className="mt-4 w-full max-w-[160px]">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#111827] transition-all duration-300"
                        style={{ width: `${mod.pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </Link>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link to="/paths" className="odin-btn odin-btn-secondary px-8 py-3 text-base">
              Explore curriculum
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Built for Mastery — White to gray-100 gradient with stats + open 2x2 editorial grid */}
      <section className="w-full bg-gradient-to-b from-white to-[#F3F4F6] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-center text-3xl font-medium tracking-tight text-gray-800">
            Built for hands-on mastery
          </h2>

          {/* Quiet live stats row */}
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-6 rounded-lg border border-gray-200/80 bg-white px-6 py-6 text-center shadow-sm sm:grid-cols-4 tabular-nums">
            <div>
              <p className="text-2xl font-semibold text-[#111827] sm:text-3xl">{overallPercent}%</p>
              <p className="mt-1 text-xs font-medium text-gray-500">Overall progress</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-[#111827] sm:text-3xl">
                {LEARNING_MODULES.length}
              </p>
              <p className="mt-1 text-xs font-medium text-gray-500">Learning paths</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-[#111827] sm:text-3xl">{totalDocs}</p>
              <p className="mt-1 text-xs font-medium text-gray-500">Technical guides</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-[#A9792B] sm:text-3xl">
                {avgScore !== null ? `${avgScore}%` : '—'}
              </p>
              <p className="mt-1 text-xs font-medium text-gray-500">Avg. score</p>
            </div>
          </div>

          {/* Open 2x2 editorial highlights (matching Odin's airy Success Stories layout) */}
          <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
            {highlights.map(({ title, description, to, Icon, iconStyle }) => (
              <div key={title} className="flex items-start gap-5">
                <div
                  className={`mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-full ring-1 ${iconStyle}`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <Link
                    to={to}
                    className="text-base font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:decoration-[#111827]"
                  >
                    {title}
                  </Link>
                  <p className="mt-2 text-[15px] leading-relaxed text-gray-600">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/progress"
              className="text-base font-medium text-gray-700 underline decoration-gray-400 underline-offset-4 transition-colors hover:text-[#111827] hover:decoration-[#111827]"
            >
              View detailed progress
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
