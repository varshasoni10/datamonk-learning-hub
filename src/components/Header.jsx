import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'

const NAV_LINKS = [
  { to: '/paths', label: 'All Paths' },
  { to: '/', label: 'Overview', end: true },
  { to: '/docs', label: 'Docs' },
  { to: '/assessments', label: 'Assessments' },
  { to: '/progress', label: 'Progress' },
]

// Top navigation bar styled after The Odin Project:
// crisp white bar, border-b gray-200, right-aligned links with gold (#CE973E) active underline,
// and black primary CTA button.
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
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-[65px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left: Brand logo + wordmark */}
        <Link to="/paths" className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <img
            src="/datamonk-mark.png"
            alt="DataMonk"
            className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9"
          />
          <span className="text-[14px] font-bold tracking-[0.06em] text-gray-900 uppercase sm:text-[15px]">
            Data Monk
          </span>
        </Link>

        {/* Right: Desktop navigation links + search + primary teal button */}
        <div className="hidden items-center md:ml-6 md:flex">
          <nav className="flex items-center space-x-6 lg:space-x-8" aria-label="Primary">
            {NAV_LINKS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center border-b-2 px-1 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-[#CE973E] text-gray-900'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-800'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}

            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev)
                setTimeout(() => inputRef.current?.focus(), 20)
              }}
              className="inline-flex items-center justify-center rounded-md px-2.5 py-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
              aria-label="Search curriculum (Ctrl+K)"
              title="Search (⌘K / Ctrl+K)"
            >
              <Search className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <Link
              to="/docs?module=01_foundation"
              className="odin-btn !min-w-0 !px-4 !py-2 bg-gray-900 text-sm text-white hover:bg-gray-800"
            >
              Get Started
            </Link>
          </nav>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false)
              setSearchOpen((prev) => !prev)
              setTimeout(() => inputRef.current?.focus(), 20)
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Search curriculum"
          >
            <Search className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSearchOpen(false)
              setMobileOpen((prev) => !prev)
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable clean search bar */}
      {searchOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] items-center gap-3">
            <Search className="h-4 w-4 shrink-0 text-gray-400" />
            <input
              ref={inputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search learning paths, documentation, or assessments..."
              className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-xs font-medium text-gray-500 hover:text-gray-900"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-1" aria-label="Mobile">
            {NAV_LINKS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md border-l-4 px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-[#CE973E] bg-gray-50 text-gray-900'
                      : 'border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}

            <div className="pt-3">
              <Link
                to="/docs?module=01_foundation"
                onClick={() => setMobileOpen(false)}
                className="odin-btn w-full bg-gray-900 text-white hover:bg-gray-800"
              >
                Get Started
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
