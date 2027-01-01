import TopNav from '../components/Header.jsx'

// Airy GitBook-inspired pure-white layout shell with centered editorial container
// and subtle footer. No bulky persistent left sidebar competing with content.
export default function MainLayout({ searchQuery, onSearchChange, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <TopNav searchQuery={searchQuery} onSearchChange={onSearchChange} />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-5 py-12 sm:px-8 lg:py-16">
        {children}
      </main>

      <footer className="border-t border-[#EFEFEC] bg-white">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-3 px-5 py-8 text-[12.5px] text-[#787875] sm:flex-row sm:items-center sm:px-8">
          <p>DataMonk Learning Hub · Built for hands-on technical learning</p>
          <a
            href="https://github.com/datamonk-dev/elearning/tree/main/curriculum2"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#525252] transition hover:text-[#111111]"
          >
            Source curriculum on GitHub ↗
          </a>
        </div>
      </footer>
    </div>
  )
}
