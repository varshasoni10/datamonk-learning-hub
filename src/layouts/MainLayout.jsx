import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, BookOpen, Compass, Terminal } from 'lucide-react'
import TopNav from '../components/Header.jsx'
import { REPO_INFO } from '../data/curriculumData.js'

function GitHubIcon({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  )
}

const FOOTER_COLUMNS = [
  {
    heading: 'Curriculum',
    links: [
      { label: 'All Paths', to: '/paths' },
      { label: 'Foundations', to: '/docs?module=01_foundation' },
      { label: 'Data Engineering', to: '/docs?module=03_data_engg' },
      { label: 'Gen AI Apps', to: '/docs?module=07_genai_app' },
    ],
  },
  {
    heading: 'Learning',
    links: [
      { label: 'Overview', to: '/' },
      { label: 'Documentation', to: '/docs' },
      { label: 'Assessments', to: '/assessments' },
      { label: 'Progress', to: '/progress' },
    ],
  },
  {
    heading: 'Tracks',
    links: [
      { label: 'Python & Backend', to: '/docs?module=02_python_backend' },
      { label: 'DevOps & Automation', to: '/docs?module=08_devops' },
      { label: 'Cybersecurity', to: '/docs?module=05_cybersecurity' },
      { label: 'Career Services', to: '/docs?module=99_career_services' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Source on GitHub', href: REPO_INFO.url },
      { label: 'Gen AI Foundations', to: '/docs?module=04_gen_ai' },
      { label: 'IoT Systems', to: '/docs?module=05_iot' },
    ],
  },
]

// Page shell styled directly after The Odin Project:
// White sticky top nav -> soft gray-50 main content -> gray-100 centered CTA band -> white 5-zone footer.
export default function MainLayout({ searchQuery, onSearchChange, children }) {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F9FAFB] text-[#1F2937]">
      <TopNav searchQuery={searchQuery} onSearchChange={onSearchChange} />

      <main
        className={
          isHome
            ? 'w-full flex-1'
            : 'mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-10 lg:py-12'
        }
      >
        {children}
      </main>

      {/* Full-bleed gray-100 CTA band matching Odin's "Support us!" section */}
      <section className="w-full bg-[#F3F4F6]">
        <div className="mx-auto max-w-xl px-5 py-14 text-center sm:px-8 sm:py-20">
          <h2 className="mb-4 text-2xl font-semibold tracking-tight text-gray-800 sm:text-3xl">
            Start learning today!
          </h2>
          <p className="text-sm leading-6 text-gray-600">
            DataMonk Learning Hub is an open, hands-on curriculum designed to help you build real engineering, data, and AI skills through structured paths and practice.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <Link to="/paths" className="odin-btn odin-btn-secondary w-full sm:w-auto">
              Explore paths
            </Link>
            <a
              href={REPO_INFO.url}
              target="_blank"
              rel="noreferrer"
              className="odin-btn odin-btn-primary w-full gap-2 sm:w-auto"
            >
              <span>View on GitHub</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Clean white multi-column footer matching The Odin Project */}
      <footer className="bg-white">
        <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-10 sm:px-6 sm:pt-12 lg:px-10">
          <div className="xl:grid xl:grid-cols-3 xl:gap-8">
            <div className="flex flex-col gap-y-6">
              <Link to="/paths" className="inline-flex items-center gap-3">
                <img
                  src="/datamonk-mark.png"
                  alt="DataMonk"
                  className="h-10 w-10 shrink-0 object-contain"
                />
                <span className="text-base font-bold tracking-[0.06em] text-gray-900 uppercase">
                  Data Monk
                </span>
              </Link>
              <p className="max-w-xs text-sm leading-6 text-gray-600">
                High quality software, data, and AI education built around hands-on projects and real technical documentation.
              </p>
              <div className="flex space-x-5">
                <a
                  href={REPO_INFO.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-400 transition-colors hover:text-gray-600"
                  aria-label="GitHub repository"
                >
                  <GitHubIcon className="h-5 w-5" />
                </a>
                <Link
                  to="/docs"
                  className="text-gray-400 transition-colors hover:text-gray-600"
                  aria-label="Documentation"
                >
                  <BookOpen className="h-5 w-5" />
                </Link>
                <Link
                  to="/paths"
                  className="text-gray-400 transition-colors hover:text-gray-600"
                  aria-label="All learning paths"
                >
                  <Compass className="h-5 w-5" />
                </Link>
                <Link
                  to="/docs?module=01_foundation"
                  className="text-gray-400 transition-colors hover:text-gray-600"
                  aria-label="Start Foundations"
                >
                  <Terminal className="h-5 w-5" />
                </Link>
              </div>
            </div>

            <div className="mt-14 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
              <div className="md:grid md:grid-cols-2 md:gap-8">
                {FOOTER_COLUMNS.slice(0, 2).map((col) => (
                  <div key={col.heading} className="mt-10 first:mt-0 md:mt-0">
                    <h3 className="text-sm font-semibold leading-6 text-gray-900">
                      {col.heading}
                    </h3>
                    <ul className="mt-4 space-y-3">
                      {col.links.map((link) => (
                        <li key={link.label}>
                          {link.href ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm leading-6 text-gray-600 transition-colors hover:text-gray-900"
                            >
                              {link.label}
                            </a>
                          ) : (
                            <Link
                              to={link.to}
                              className="text-sm leading-6 text-gray-600 transition-colors hover:text-gray-900"
                            >
                              {link.label}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="md:grid md:grid-cols-2 md:gap-8">
                {FOOTER_COLUMNS.slice(2, 4).map((col) => (
                  <div key={col.heading} className="mt-10 first:mt-0 md:mt-0">
                    <h3 className="text-sm font-semibold leading-6 text-gray-900">
                      {col.heading}
                    </h3>
                    <ul className="mt-4 space-y-3">
                      {col.links.map((link) => (
                        <li key={link.label}>
                          {link.href ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm leading-6 text-gray-600 transition-colors hover:text-gray-900"
                            >
                              {link.label}
                            </a>
                          ) : (
                            <Link
                              to={link.to}
                              className="text-sm leading-6 text-gray-600 transition-colors hover:text-gray-900"
                            >
                              {link.label}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-16 border-t border-gray-900/10 pt-8 sm:mt-20 lg:mt-24">
            <p className="text-xs leading-5 text-gray-600">
              © {new Date().getFullYear()} DataMonk Learning Hub. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
