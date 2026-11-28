export const BALL_SCRIPT = [
  '1', '4', '1', '0', '6', '2', '1', 'W', '4', '1',
  '1', '0', '2', '6', '1', '4', '0', '1', 'W', '1',
  '4', '2', '1', '6', '0', '1', '1', '4', '2', 'W',
  '1', '0', '4', '6', '1', '2', '1', '4', '0', '1',
]

export function decimalOvers(overs) {
  const [over = '0', ball = '0'] = String(overs ?? '0.0').split('.')
  return Number(over) + Number(ball) / 6
}

export function formatRate(runs, overs) {
  const value = decimalOvers(overs)
  if (!value) return '0.00'
  return (runs / value).toFixed(2)
}

function swapStrike(batters) {
  if (!batters || batters.length < 2) return
  for (const batter of batters) batter.onStrike = !batter.onStrike
  if (!batters.some((batter) => batter.onStrike)) batters[0].onStrike = true
}

function rotateBowler(match, squad) {
  const bowlers = squad?.bowlers || []
  if (!bowlers.length) return
  const index = bowlers.indexOf(match.bowler?.name)
  const name = bowlers[(index + 1) % bowlers.length]
  match.bowler = { name, overs: '0.0', runs: 0, wickets: 0 }
}

export function applyBall(match, token, bowlingSquad) {
  if ((match.thisOver || []).length >= 6) {
    match.thisOver = []
    rotateBowler(match, bowlingSquad)
  }

  const isWicket = token === 'W'
  const runs = isWicket ? 0 : Number(token) || 0
  const label = token === '0' ? '•' : token

  match.runs += runs
  match.bowler.runs += runs
  match.bowler.overs = stepOvers(match.bowler.overs)
  match.overs = stepOvers(match.overs)

  const striker = match.batters.find((batter) => batter.onStrike) || match.batters[0]
  striker.balls += 1

  if (isWicket) {
    match.wickets += 1
    match.bowler.wickets += 1
    if (match.wickets < 10) {
      const next = match.batterQueue?.shift()
      if (next) {
        const index = match.batters.findIndex((batter) => batter === striker)
        match.batters.splice(index, 1, { name: next, runs: 0, balls: 0, onStrike: true })
      }
    }
  } else {
    striker.runs += runs
    if (runs % 2 === 1) swapStrike(match.batters)
  }

  match.thisOver = [...(match.thisOver || []), label]
  if (match.thisOver.length === 6) swapStrike(match.batters)

  const inningsOver = match.wickets >= 10 || decimalOvers(match.overs) >= Number(match.totalOvers || 20)
  return { inningsOver }
}

function stepOvers(overs) {
  const [overText = '0', ballText = '0'] = String(overs).split('.')
  let over = Number(overText)
  let ball = Number(ballText) + 1
  if (ball >= 6) {
    over += 1
    ball = 0
  }
  return `${over}.${ball}`
}

export function beginNextInnings(match, teamsByShort, squads) {
  const nextBatting = match.bowlingShort
  const nextBowling = match.battingShort
  const batting = teamsByShort[nextBatting]
  const bowling = teamsByShort[nextBowling]
  const squad = squads[nextBatting]
  const attack = squads[nextBowling]
  const order = squad?.batters || ['Batter One', 'Batter Two']

  match.status = 'live'
  match.battingShort = nextBatting
  match.bowlingShort = nextBowling
  match.battingName = batting?.name || nextBatting
  match.bowlingName = bowling?.name || nextBowling
  match.runs = 0
  match.wickets = 0
  match.overs = '0.0'
  match.totalOvers = 20
  match.innings = (match.innings || 1) + 1
  match.batters = [
    { name: order[0], runs: 0, balls: 0, onStrike: true },
    { name: order[1] || 'Batter Two', runs: 0, balls: 0, onStrike: false },
  ]
  match.batterQueue = order.slice(2)
  match.bowler = {
    name: attack?.bowlers?.[0] || 'Bowler',
    overs: '0.0',
    runs: 0,
    wickets: 0,
  }
  match.thisOver = []
}

export function presentMatch(match) {
  if (!match) return null
  const bowler = match.bowler || { name: '', overs: '0.0', runs: 0, wickets: 0 }
  const economyBase = decimalOvers(bowler.overs)
  return {
    status: match.status || 'live',
    battingTeam: { short: match.battingShort, name: match.battingName },
    bowlingTeam: { short: match.bowlingShort, name: match.bowlingName },
    runs: match.runs,
    wickets: match.wickets,
    overs: match.overs,
    totalOvers: match.totalOvers,
    runRate: formatRate(match.runs, match.overs),
    batters: (match.batters || []).map((batter) => ({
      name: batter.name,
      runs: batter.runs,
      balls: batter.balls,
      onStrike: Boolean(batter.onStrike),
    })),
    bowler: {
      name: bowler.name,
      overs: bowler.overs,
      runs: bowler.runs,
      wickets: bowler.wickets,
      economy: economyBase ? (bowler.runs / economyBase).toFixed(2) : '0.00',
    },
    thisOver: match.thisOver || [],
    thisOverRuns: (match.thisOver || []).reduce((sum, ball) => sum + (Number(ball) || 0), 0),
  }
}

export function initialMatch() {
  return {
    key: 'live',
    status: 'live',
    battingShort: 'RCB',
    bowlingShort: 'CSK',
    battingName: 'Royal Challengers Bengaluru',
    bowlingName: 'Chennai Super Kings',
    runs: 117,
    wickets: 3,
    overs: '12.5',
    totalOvers: 20,
    innings: 1,
    scriptIndex: 0,
    batters: [
      { name: 'Liam Livingstone', runs: 26, balls: 18, onStrike: true },
      { name: 'Jitesh Sharma', runs: 9, balls: 3, onStrike: false },
    ],
    batterQueue: [
      'Tim David',
      'Romario Shepherd',
      'Krunal Pandya',
      'Bhuvneshwar Kumar',
      'Josh Hazlewood',
      'Yash Dayal',
    ],
    bowler: { name: 'Khaleel Ahmed', overs: '3.5', runs: 44, wickets: 2 },
    thisOver: ['1', '4', '6', 'W', '2'],
  }
}
