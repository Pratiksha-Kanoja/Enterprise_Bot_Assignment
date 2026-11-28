import { config } from '../config.js'
import { Match } from '../models.js'
import { SQUADS, teamByShort } from '../data/teams.js'
import { BALL_SCRIPT, applyBall, beginNextInnings } from '../lib/matchState.js'

let timer
let ticking = false

const teamsByShort = Object.fromEntries(
  ['RCB', 'CSK', 'MI', 'KKR', 'SRH', 'RR', 'DC', 'PBKS', 'GT', 'LSG'].map((short) => [short, teamByShort(short)]),
)

export function startSimulator() {
  if (process.env.SIMULATOR === 'off') {
    console.log('Score simulator disabled')
    return
  }
  stopSimulator()
  timer = setInterval(() => {
    tick().catch((error) => console.error('Score simulator failed', error))
  }, config.simulatorIntervalMs)
  console.log(`Live score simulator every ${config.simulatorIntervalMs}ms`)
}

export function stopSimulator() {
  clearInterval(timer)
}

async function tick() {
  if (ticking) return
  ticking = true
  try {
    const match = await Match.findOne({ key: 'live' })
    if (!match) return

    if (match.status === 'break') {
      beginNextInnings(match, teamsByShort, SQUADS)
    } else {
      const token = BALL_SCRIPT[match.scriptIndex % BALL_SCRIPT.length]
      match.scriptIndex += 1
      const bowlingSquad = SQUADS[match.bowlingShort]
      const { inningsOver } = applyBall(match, token, bowlingSquad)
      if (inningsOver) match.status = 'break'
    }

    match.markModified('batters')
    match.markModified('batterQueue')
    match.markModified('thisOver')
    match.markModified('bowler')
    await match.save()
  } finally {
    ticking = false
  }
}
