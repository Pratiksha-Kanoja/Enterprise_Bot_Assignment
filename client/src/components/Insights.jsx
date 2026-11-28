import { splitName, themeColor } from '../format'
import { TeamBadge } from './ui'

export function Insights({ teams, subscribed }) {
  const maxTitles = 10
  return (
    <div className="insights">
      <section className="panel">
        <h3>IPL titles</h3>
        <div className="title-chart" aria-hidden="false">
          <div className="title-scale">
            <span>10</span>
            <span>5</span>
            <span>0</span>
          </div>
          <div className="title-bars">
            {teams.map((team) => (
              <div className="title-col" key={team.short}>
                <div className="title-bar-wrap">
                  <div
                    className="title-bar"
                    style={{
                      height: `${Math.max(team.titles ? 8 : 0, (team.titles / maxTitles) * 100)}%`,
                      background: themeColor(team.short),
                    }}
                    title={`${team.name}: ${team.titles}`}
                  />
                </div>
                <span>{team.short}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <h3>Season record</h3>
          <p className="legend"><i className="swatch win" /> Wins <i className="swatch loss" /> Losses</p>
        </header>
        {subscribed.length === 0 && <p className="empty-copy">Follow a team to compare its season.</p>}
        <div className="records">
          {subscribed.map((team) => {
            const played = Math.max(team.wins + team.losses, 1)
            return (
              <div className="record" key={team.id}>
                <TeamBadge short={team.short} size="sm" />
                <div className="record-track" title={`${team.wins} wins, ${team.losses} losses`}>
                  <span className="win" style={{ width: `${(team.wins / played) * 100}%` }} />
                  <span className="loss" style={{ width: `${(team.losses / played) * 100}%` }} />
                </div>
                <b>{team.points} pts</b>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export function Discover({ teams, onFollow, busyId }) {
  return (
    <section className="discover">
      <h2>Discover teams</h2>
      {teams.length === 0 && <p className="empty-copy">You follow every team.</p>}
      <div className="discover-grid">
        {teams.map((team) => {
          const [first, last] = splitName(team.captain)
          return (
            <article key={team.id} className="discover-card">
              <TeamBadge short={team.short} />
              <div>
                <h3>{team.name}</h3>
                <p>{team.city}</p>
                <p>{team.titles} {team.titles === 1 ? 'title' : 'titles'}</p>
                <p className="captain-name">{first}{last ? <><br />{last}</> : null}</p>
              </div>
              <button type="button" className="follow" onClick={() => onFollow(team)} disabled={busyId === team.id}>
                {busyId === team.id ? 'Following…' : 'Follow'}
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
