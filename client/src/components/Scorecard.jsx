import { ballKind } from '../format'
import { TeamBadge } from './ui'

export function Scorecard({ match, followed }) {
  if (!match) {
    return <section className="scorecard scorecard-empty">Waiting for the live score…</section>
  }

  const live = match.status === 'live'
  return (
    <section className="scorecard">
      <header className="score-top">
        <div className="score-matchup">
          <span className={`live-pill ${live ? 'is-live' : ''}`}>{live ? 'Live' : 'Break'}</span>
          <span>{match.battingTeam.name} vs {match.bowlingTeam.name}</span>
        </div>
        {followed && <span className="followed-pill">Followed</span>}
      </header>

      <div className="score-main">
        <div className="score-total">
          <TeamBadge short={match.battingTeam.short} />
          <strong>{match.runs}/{match.wickets}</strong>
        </div>
        <dl className="score-meta">
          <div>
            <dt>This over</dt>
            <dd>{match.thisOverRuns}</dd>
          </div>
          <div>
            <dt>Overs</dt>
            <dd>{match.overs}/{match.totalOvers}</dd>
          </div>
          <div>
            <dt>Run rate</dt>
            <dd>{match.runRate}</dd>
          </div>
        </dl>
      </div>

      <div className="score-grid">
        <div>
          <div className="col-head">
            <span>Batter</span>
            <span>R</span>
            <span>B</span>
          </div>
          {match.batters.map((batter) => (
            <div className="player-row" key={batter.name}>
              <span>{batter.name}{batter.onStrike ? '*' : ''}</span>
              <span>{batter.runs}</span>
              <span>{batter.balls}</span>
            </div>
          ))}
          <div className="col-head bowler-head">
            <span>Bowler</span>
            <span>O</span>
            <span>R</span>
            <span>W</span>
            <span>Econ</span>
          </div>
          <div className="player-row bowler-row">
            <span>{match.bowler.name}</span>
            <span>{match.bowler.overs}</span>
            <span>{match.bowler.runs}</span>
            <span>{match.bowler.wickets}</span>
            <span>{match.bowler.economy}</span>
          </div>
        </div>
        <div className="this-over">
          <div className="col-head"><span>This over</span></div>
          <div className="balls">
            {match.thisOver.length === 0 && <span className="over-wait">New over</span>}
            {match.thisOver.map((ball, index) => (
              <span key={`${ball}-${index}`} className={`ball ball-${ballKind(ball)}`}>
                {ball === '•' ? '' : ball}
              </span>
            ))}
          </div>
          <p>{match.thisOverRuns} runs</p>
        </div>
      </div>
    </section>
  )
}
