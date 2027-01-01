import { useEffect, useRef, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'

const CENTER_NAV = [
  { to: '/', label: 'Overview', end: true },
  { to: '/paths', label: 'Curriculum' },
  { to: '/docs', label: 'Docs' },
  { to: '/assessments', label: 'Assessments' },
  { to: '/progress', label: 'Progress' },
]

// Airy GitBook-inspired top navigation bar with centered links,
// soft pill actions, and working Cmd/Ctrl+K search.
export default function TopNav({ searchQuery, onSearchChange }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
        setTimeout(() => inputRef.current?.focus(), 20)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <header className="sticky top-0 z-30 border-b border-[#EFEFEC] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8">
        {/* Left: Real Data Monk mark + clean wordmark */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img
            src="/datamonk-mark.png"
            alt="DataMonk"
            className="h-7 w-7 shrink-0 object-contain"
          />
          <span className="text-[14px] font-bold tracking-[0.04em] text-[#111111]">
            DATA <span className="text-[#5B35D5]">MONK</span>
          </span>
        </Link>

        {/* Center navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {CENTER_NAV.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 text-[13.5px] font-medium transition ${
                  isActive
                    ? 'bg-[#F4F4F2] text-[#111111]'
                    : 'text-[#525252] hover:text-[#111111]'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions: GitBook pill rhythm */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((prev) => !prev)
              setTimeout(() => inputRef.current?.focus(), 20)
            }}
            className="hidden h-8.5 items-center gap-2 rounded-full bg-[#F4F4F2] px-3 text-[12.5px] font-medium text-[#525252] transition hover:bg-[#EAEAE6] hover:text-[#111111] sm:inline-flex"
            aria-label="Search handbook"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Search</span>
            <kbd className="font-mono text-[10px] text-[#787875]">⌘K</kbd>
          </button>

          <Link
            to="/docs?module=01_foundation"
            className="hidden h-8.5 items-center rounded-full bg-[#111111] px-4 text-[13px] font-medium text-white transition hover:bg-[#2A2A2A] md:inline-flex"
          >
            Start reading
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full text-[#525252] hover:bg-[#F4F4F2] lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Expandable clean search bar */}
      {searchOpen && (
        <div className="border-t border-[#EFEFEC] bg-white px-5 py-3 sm:px-8">
          <div className="mx-auto flex max-w-[1160px] items-center gap-2">
            <Search className="h-4 w-4 shrink-0 text-[#787875]" />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search modules, documentation, or quizzes..."
              className="w-full bg-transparent text-[14px] text-[#111111] placeholder:text-[#9A9A95] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-[12px] font-medium text-[#787875] hover:text-[#111111]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="rounded-full px-2.5 py-1 text-[12px] font-medium text-[#525252] hover:bg-[#F4F4F2]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EFEFEC] bg-white px-5 py-4 lg:hidden">
          <div className="mb-3 flex items-center gap-2 rounded-full bg-[#F4F4F2] px-3.5 py-2">
            <Search className="h-4 w-4 text-[#787875]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search handbook..."
              className="w-full bg-transparent text-[13.5px] text-[#111111] placeholder:text-[#8E8E88] focus:outline-none"
            />
          </div>

          <nav className="flex flex-col space-y-1">
            {CENTER_NAV.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-[14px] font-medium transition ${
                    isActive
                      ? 'bg-[#F4F4F2] text-[#111111]'
                      : 'text-[#525252] hover:bg-[#F9F9F8] hover:text-[#111111]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
