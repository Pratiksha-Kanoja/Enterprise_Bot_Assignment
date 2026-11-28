import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { sortTeams } from '../format'

const FIELDS = ['captain', 'headCoach', 'homeGround', 'titles', 'wins', 'losses', 'points']

export function AdminPage() {
  const [teams, setTeams] = useState([])
  const [short, setShort] = useState('CSK')
  const [draft, setDraft] = useState({})
  const [baseline, setBaseline] = useState({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    api.teams().then((data) => {
      const ordered = sortTeams(data.teams)
      setTeams(ordered)
      const first = ordered.find((team) => team.short === 'CSK') || ordered[0]
      if (first) select(first)
    }).catch((err) => setError(err.message))
  }, [])

  function select(team) {
    const next = Object.fromEntries(FIELDS.map((field) => [field, team[field]]))
    setShort(team.short)
    setDraft(next)
    setBaseline(next)
    setMessage('')
  }

  function patchFromDraft() {
    const patch = {}
    for (const field of FIELDS) {
      if (String(draft[field]) !== String(baseline[field])) patch[field] = draft[field]
    }
    return patch
  }

  async function onSubmit(event) {
    event.preventDefault()
    const patch = patchFromDraft()
    if (!Object.keys(patch).length) {
      setError('Change one or more fields first. Several fields in one save become a single notification.')
      setMessage('')
      return
    }
    setPending(true)
    setError('')
    setMessage('')
    try {
      const data = await api.updateTeam(short, patch)
      select(data.team)
      setTeams((current) => current.map((team) => (team.short === data.team.short ? data.team : team)))
      setMessage(`Updated ${Object.keys(patch).join(', ')}. Subscribers get one grouped notification.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setPending(false)
    }
  }

  const changed = Object.keys(patchFromDraft())

  return (
    <main className="admin-screen">
      <form className="admin-card" onSubmit={onSubmit}>
        <Link to="/" className="text-button">Back to dashboard</Link>
        <h1>Update a team</h1>
        <p className="lede">
          This admin endpoint writes straight to MongoDB. Followers who are online get the change over the WebSocket. Followers who are logged out see it the next time they sign in. Editing several fields at once sends one notification.
        </p>

        <label>
          Team
          <select
            value={short}
            onChange={(event) => select(teams.find((team) => team.short === event.target.value))}
          >
            {teams.map((team) => <option key={team.short} value={team.short}>{team.short} — {team.name}</option>)}
          </select>
        </label>

        {FIELDS.map((field) => (
          <label key={field}>
            {field}
            <input
              value={draft[field] ?? ''}
              onChange={(event) => setDraft((current) => ({ ...current, [field]: event.target.value }))}
            />
          </label>
        ))}

        <p className="hint">{changed.length ? `Will update: ${changed.join(', ')}` : 'No fields changed yet.'}</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="form-ok">{message}</p>}
        <button className="primary" type="submit" disabled={pending}>
          {pending ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </main>
  )
}
