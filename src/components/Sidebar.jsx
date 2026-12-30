import { NavLink, useLocation } from 'react-router-dom'
import { LEARNING_MODULES, REPO_INFO } from '../data/curriculumData.js'
import {
  BarChartIcon,
  BookOpenIcon,
  CloseIcon,
  ExternalLinkIcon,
  HelpCircleIcon,
  HomeIcon,
} from './Icons.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: HomeIcon, end: true },
  { to: '/docs', label: 'Documentation', icon: BookOpenIcon },
  { to: '/quizzes', label: 'Quizzes', icon: HelpCircleIcon },
  { to: '/progress', label: 'Progress', icon: BarChartIcon },
]

// Persistent left sidebar on desktop and slide-over drawer on mobile.
export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation()
  const activeModuleParam = new URLSearchParams(location.search).get('module')

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <NavLink to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
              DM
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-slate-900">
                DataMonk
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Learning Hub
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
            aria-label="Close navigation menu"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable navigation area */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          <nav className="mt-2 space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Curriculum module quick list */}
          <div className="mt-6">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Curriculum ({LEARNING_MODULES.length})
            </p>
            <ul className="mt-2 space-y-0.5">
              {LEARNING_MODULES.map((mod) => {
                const isActiveModule =
                  location.pathname === '/docs' && activeModuleParam === mod.id
                return (
                  <li key={mod.id}>
                    <NavLink
                      to={`/docs?module=${mod.id}`}
                      onClick={onClose}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        isActiveModule
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span className="truncate">
                        <span className="mr-1.5 opacity-60">{mod.number}.</span>
                        {mod.title}
                      </span>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] ${
                          isActiveModule
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {mod.docCount}
                      </span>
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        {/* Footer source attribution */}
        <div className="border-t border-slate-100 p-4">
          <a
            href={REPO_INFO.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
          >
            <span className="truncate">{REPO_INFO.name}</span>
            <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>
      </aside>
    </>
  )
}
