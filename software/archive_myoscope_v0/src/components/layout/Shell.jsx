import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import { Link } from 'react-router-dom'

/**
 * App chrome: sidebar dashboard layout for tool pages,
 * slim marketing header for the landing page.
 */
export default function Shell() {
  const { pathname } = useLocation()
  const isLanding = pathname === '/'

  if (isLanding) {
    return (
      <div className="app-bg min-h-screen">
        <header className="fixed inset-x-0 top-0 z-40 border-b border-border/60 bg-canvas/80 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
            <Link to="/" className="font-display text-lg font-bold tracking-tight text-fg">
              Myo<span className="text-accent">Scope</span>
            </Link>
            <div className="flex items-center gap-3">
              <Link
                to="/dashboard"
                className="rounded-lg bg-accent px-3 py-1.5 font-display text-sm font-semibold text-on-accent transition hover:brightness-110"
              >
                Open app
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-canvas text-fg">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <main className="flex-1 overflow-auto pt-14 md:pt-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
