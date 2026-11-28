import { FIELD_OPTIONS } from '../format'
import { TeamBadge } from './ui'

export function TeamCard({ team, busy, onUnfollow, onWatch }) {
  function choose(field) {
    if (busy) return
    if (field === 'everything') {
      onWatch(team, true, [])
      return
    }
    if (team.watchAll) {
      onWatch(team, false, [field])
      return
    }
    const selected = new Set(team.fields)
    if (selected.has(field)) selected.delete(field)
    else selected.add(field)
    const next = FIELD_OPTIONS.map(([key]) => key).filter((key) => selected.has(key))
    if (!next.length || next.length === FIELD_OPTIONS.length) onWatch(team, true, [])
    else onWatch(team, false, next)
  }

  return (
    <article className="team-card">
      <header className="team-card-top">
        <div className="team-id">
          <TeamBadge short={team.short} />
          <div>
            <h3>{team.name}</h3>
            <p>{team.city}</p>
          </div>
        </div>
        <button type="button" className="text-button" onClick={() => onUnfollow(team)} disabled={busy}>
          Unfollow
        </button>
      </header>

      <div className="stat-grid">
        <div><span>Titles</span><strong>{team.titles}</strong></div>
        <div><span>Record</span><strong>{team.wins}-{team.losses}</strong></div>
        <div><span>Points</span><strong>{team.points}</strong></div>
      </div>

      <dl className="meta-list">
        <div><dt>Captain</dt><dd>{team.captain}</dd></div>
        <div><dt>Head coach</dt><dd>{team.headCoach}</dd></div>
        <div><dt>Home ground</dt><dd>{team.homeGround}</dd></div>
      </dl>

      <div className="watch">
        <p>Notify me about</p>
        <div className="chips">
          <button type="button" className={team.watchAll ? 'chip on' : 'chip'} onClick={() => choose('everything')}>
            Everything
          </button>
          {FIELD_OPTIONS.map(([key, label]) => {
            const on = !team.watchAll && team.fields.includes(key)
            return (
              <button type="button" key={key} className={on ? 'chip on' : 'chip'} onClick={() => choose(key)}>
                {label}
              </button>
            )
          })}
        </div>
      </div>
    </article>
  )
}
