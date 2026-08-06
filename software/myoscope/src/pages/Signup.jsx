import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const { signUp, user, configured } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      const data = await signUp(email, password)
      if (data.session) {
        navigate('/dashboard', { replace: true })
      } else {
        setMessage('Check your email to confirm your account, then sign in.')
      }
    } catch (err) {
      setError(err.message || String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-16">
      <div className="card p-6 md:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Account</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-fg">Create account</h1>
        <p className="mt-3 text-sm text-muted">
          Save EMG sessions to your private library and unlock analytics.
        </p>

        {!configured && (
          <p className="mt-6 rounded-lg border border-warn/30 bg-warn/10 p-3 font-mono text-xs text-warn">
            Supabase env vars are missing — signup will fail until you add them.
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 font-mono text-sm text-fg outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-canvas px-3 py-2.5 font-mono text-sm text-fg outline-none focus:border-accent"
            />
          </label>
          {error && <p className="font-mono text-sm text-danger">{error}</p>}
          {message && <p className="font-mono text-sm text-accent">{message}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-accent py-3 font-display text-sm font-semibold text-on-accent transition hover:brightness-110 disabled:opacity-50"
          >
            {busy ? 'Creating…' : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-accent underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
