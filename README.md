# DataMonk Learning Hub

An interactive e-learning platform frontend built with **React**, **Vite**, **JavaScript**, **Tailwind CSS v4**, and **React Router**.

Source curriculum: [`datamonk-dev/elearning/tree/main/curriculum2`](https://github.com/datamonk-dev/elearning/tree/main/curriculum2) (read-only reference — original repository is not modified).

## Current Milestone (v0.1)
- Modular project architecture
- Responsive sidebar + top header layout
- Modern Dashboard with real module metadata (9 modules, 179 Markdown files)
- Category filter pills and live module/topic search
- Route scaffolding for Documentation Reader, Quizzes, and Progress pages

## Scripts
```bash
# Install dependencies (using pnpm via corepack if npm is unavailable)
corepack pnpm@9.15.4 install

# Start development server
corepack pnpm@9.15.4 dev

# Build for production
corepack pnpm@9.15.4 build
```

## Project Structure
- `src/main.jsx` — React entry point wrapped in `BrowserRouter`
- `src/App.jsx` — Application routes and shared search state
- `src/layouts/MainLayout.jsx` — Shared Sidebar + Header shell
- `src/components/Icons.jsx` — Lightweight inline SVG icons
- `src/components/Sidebar.jsx` — Navigation links and curriculum quick list
- `src/components/Header.jsx` — Top bar with mobile toggle and search input
- `src/components/StatCard.jsx` — Reusable dashboard metric card
- `src/components/ModuleCard.jsx` — Reusable curriculum module card
- `src/data/curriculumData.js` — Real metadata from `curriculum2`
- `src/pages/DashboardPage.jsx` — Main dashboard overview
- `src/pages/ComingSoonPage.jsx` — Placeholder pages for upcoming milestones
