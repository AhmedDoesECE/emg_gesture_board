import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const navItems = [
  {
    to: '/dashboard',
    label: 'Live',
    hint: 'Waveforms & classify',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M3 12h3l2-6 4 12 2-6h7"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    to: '/sessions',
    label: 'Sessions',
    hint: 'Recording library',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.75" />
        <path d="M8 9h8M8 13h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    to: '/analytics',
    label: 'Analytics',
    hint: 'Trends & quality',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M4 19V5M4 19h16"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path d="M8 15v-4M12 15V8M16 15v-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
    ),
  },
]

export default function Sidebar() {
  const { user, signOut, configured } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeMobile = () => setMobileOpen(false)

  const aside = (
    <aside className="flex h-full w-[var(--sidebar-width)] flex-col border-r border-border bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-4">
        <Link to="/" onClick={closeMobile} className="font-display text-lg font-bold tracking-tight text-fg">
          Myo<span className="text-accent">Scope</span>
        </Link>
        <ThemeToggle />
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        <p className="mb-1 px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Workspace</p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={closeMobile}
            className={({ isActive }) =>
              `flex items-start gap-3 rounded-xl px-3 py-2.5 transition ${
                isActive
                  ? 'bg-accent/10 text-accent'
                  : 'text-muted hover:bg-canvas hover:text-fg'
              }`
            }
          >
            <span className="mt-0.5 shrink-0">{item.icon}</span>
            <span>
              <span className="block font-display text-sm font-semibold">{item.label}</span>
              <span className="block font-mono text-[10px] opacity-70">{item.hint}</span>
            </span>
          </NavLink>
        ))}

        <div className="mt-4 border-t border-border pt-4">
          <p className="mb-1 px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Explore</p>
          <NavLink
            to="/"
            end
            onClick={closeMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-canvas hover:text-fg'
              }`
            }
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display font-semibold">Home</span>
          </NavLink>
        </div>
      </nav>

      <div className="border-t border-border p-4">
        {!configured && (
          <p className="mb-3 font-mono text-[10px] text-warn">Demo · no Supabase</p>
        )}
        {user ? (
          <div className="space-y-2">
            <p className="truncate font-mono text-[11px] text-muted">{user.email}</p>
            <button
              type="button"
              onClick={() => signOut()}
              className="w-full rounded-lg border border-border px-3 py-2 font-display text-sm text-fg transition hover:border-accent/40 hover:text-accent"
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Link
              to="/login"
              onClick={closeMobile}
              className="rounded-lg bg-accent px-3 py-2 text-center font-display text-sm font-semibold text-on-accent transition hover:brightness-110"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              onClick={closeMobile}
              className="rounded-lg border border-border px-3 py-2 text-center font-display text-sm text-fg transition hover:border-accent/40"
            >
              Create account
            </Link>
          </div>
        )}
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <div className="hidden h-screen shrink-0 md:block">{aside}</div>

      {/* Mobile top bar + drawer */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-surface px-4 md:hidden">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-fg"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </button>
        <Link to="/" className="font-display text-base font-bold text-fg">
          Myo<span className="text-accent">Scope</span>
        </Link>
        <ThemeToggle />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-fg/30"
            onClick={closeMobile}
          />
          <div className="absolute inset-y-0 left-0 shadow-xl">{aside}</div>
        </div>
      )}
    </>
  )
}
