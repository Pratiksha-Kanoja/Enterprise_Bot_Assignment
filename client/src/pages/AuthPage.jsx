import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { TEAM_ORDER } from '../format'
import { useAuth } from '../auth'
import { EyeIcon, LockIcon, UserIcon } from '../components/ui'

export function AuthPage() {
  const { user, login, register } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const mode = location.pathname === '/signup' ? 'signup' : 'login'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      if (mode === 'signup') await register({ username, password })
      else await login({ username, password })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="auth-hero">
          <p className="brand">IPL Live</p>
          <div>
            <h1>Your team changes.<br />You know first.</h1>
            <p>
              Follow the franchises you care about, choose exactly which details matter, and get every update the moment it happens — even the ones you missed while away.
            </p>
          </div>
          <div className="hero-chips">
            {TEAM_ORDER.map((short) => <span key={short}>{short}</span>)}
          </div>
        </div>

        <form className="auth-form" onSubmit={onSubmit}>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="lede">{mode === 'login' ? 'Log in to catch up on your teams.' : 'Pick a username to start following teams.'}</p>

          <div className="tabs">
            <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => navigate('/login')}>Log in</button>
            <button type="button" className={mode === 'signup' ? 'on' : ''} onClick={() => navigate('/signup')}>Register</button>
          </div>

          <label>
            Username
            <span className="field">
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                required
              />
              <UserIcon />
            </span>
          </label>
          <label>
            Password
            <span className="field">
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
              <LockIcon />
              <button
                type="button"
                className="ghost-icon"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((value) => !value)}
              >
                <EyeIcon off={showPassword} />
              </button>
            </span>
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary" type="submit" disabled={pending}>
            {pending ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  )
}
