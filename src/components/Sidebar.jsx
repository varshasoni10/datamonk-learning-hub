import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  Bookmark,
  ClipboardCheck,
  Compass,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Settings,
  X,
} from 'lucide-react'

const PRIMARY_NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/paths', label: 'Curriculum', icon: Compass },
  { to: '/docs', label: 'Documentation', icon: BookOpen },
  { to: '/assessments', label: 'Assessments', icon: ClipboardCheck },
  { to: '/my-quizzes', label: 'Custom Quizzes', icon: PenLine },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
]

const SECONDARY_NAV = [
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/settings', label: 'Settings', icon: Settings },
]

// Clean collapsible sidebar displaying the authentic Data Monk logo.
export default function Sidebar({
  isOpen,
  onClose,
  collapsed,
  onToggleCollapse,
  profile,
  bookmarksCount = 0,
  aiQuizzesCount = 0,
}) {
  const initials = (profile?.name || 'L')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('')

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#141917]/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#E5E4DE] bg-white transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-[64px]' : 'w-[236px]'}`}
      >
        {/* Brand header with real Data Monk logo */}
        <div className="flex h-14 items-center justify-between border-b border-[#E5E4DE] px-3.5">
          <NavLink
            to="/"
            onClick={onClose}
            className={`flex min-w-0 items-center gap-2.5 ${collapsed ? 'mx-auto' : ''}`}
            title="DataMonk Learning Hub"
          >
            <img
              src="/datamonk-mark.png"
              alt="DataMonk"
              className="h-7 w-7 shrink-0 object-contain"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-bold leading-none tracking-[0.03em] text-[#1E2346]">
                  DATA <span className="text-[#5B35D5]">MONK</span>
                </p>
                <p className="mt-1 truncate text-[10.5px] font-medium leading-none text-[#767E7A]">
                  Learning Hub
                </p>
              </div>
            )}
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#767E7A] hover:bg-[#F3F3EF] hover:text-[#141917] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden rounded-md p-1 text-[#767E7A] transition hover:bg-[#F3F3EF] hover:text-[#141917] lg:inline-flex"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <div className="flex flex-1 flex-col overflow-y-auto px-2.5 py-3.5">
          {!collapsed && (
            <p className="px-2.5 pb-1.5 text-[11px] font-medium text-[#767E7A]">
              Workspace
            </p>
          )}

          <nav className="space-y-0.5" aria-label="Primary navigation">
            {PRIMARY_NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-[#EDF3F0] text-[#14362B]'
                      : 'text-[#4F5854] hover:bg-[#F4F4F1] hover:text-[#141917]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && !collapsed && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-[#14362B]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#14362B]' : 'text-[#767E7A] group-hover:text-[#141917]'
                      }`}
                    />
                    {!collapsed && (
                      <>
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        {to === '/my-quizzes' && aiQuizzesCount > 0 && (
                          <span className="tabular-nums text-[11px] font-medium text-[#767E7A]">
                            {aiQuizzesCount}
                          </span>
                        )}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="my-3.5 border-t border-[#E5E4DE]" />

          {!collapsed && (
            <p className="px-2.5 pb-1.5 text-[11px] font-medium text-[#767E7A]">
              Library
            </p>
          )}

          <nav className="space-y-0.5" aria-label="Library navigation">
            {SECONDARY_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-[#EDF3F0] text-[#14362B]'
                      : 'text-[#4F5854] hover:bg-[#F4F4F1] hover:text-[#141917]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && !collapsed && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-[#14362B]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#14362B]' : 'text-[#767E7A] group-hover:text-[#141917]'
                      }`}
                    />
                    {!collapsed && (
                      <>
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        {to === '/bookmarks' && bookmarksCount > 0 && (
                          <span className="tabular-nums text-[11px] font-medium text-[#767E7A]">
                            {bookmarksCount}
                          </span>
                        )}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="mt-3 hidden items-center justify-center rounded-md p-2 text-[#767E7A] transition hover:bg-[#F4F4F1] hover:text-[#141917] lg:flex"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Account footer */}
        <div className="border-t border-[#E5E4DE] p-2.5">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={`flex items-center gap-2.5 rounded-md p-1.5 transition hover:bg-[#F4F4F1] ${
              collapsed ? 'justify-center' : ''
            }`}
            title={collapsed ? profile?.name || 'Learner' : undefined}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#14362B] text-[11px] font-semibold text-white">
              {initials}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium leading-tight text-[#141917]">
                  {profile?.name || 'Learner'}
                </p>
                <p className="truncate text-[11px] leading-tight text-[#767E7A]">
                  {profile?.role || 'Engineering Track'}
                </p>
              </div>
            )}
          </NavLink>
        </div>
      </aside>
    </>
  )
}
