export const TEAM_ORDER = ['CSK', 'MI', 'RCB', 'KKR', 'SRH', 'RR', 'DC', 'PBKS', 'GT', 'LSG']

export const THEME = {
  CSK: '#f5c518',
  MI: '#004ba0',
  RCB: '#e10600',
  KKR: '#3a225d',
  SRH: '#f26522',
  RR: '#ea1a85',
  DC: '#2563eb',
  PBKS: '#c8102e',
  GT: '#1b2a4a',
  LSG: '#00a3e0',
}

export const FIELD_OPTIONS = [
  ['captain', 'Captain'],
  ['headCoach', 'Head coach'],
  ['homeGround', 'Home ground'],
  ['titles', 'Titles'],
  ['wins', 'Wins'],
  ['losses', 'Losses'],
  ['points', 'Points'],
]

export function themeColor(short) {
  return THEME[short] || '#334155'
}

export function badgeInk(short) {
  return short === 'CSK' ? '#1a1a1a' : '#ffffff'
}

export function sortTeams(teams) {
  return [...teams].sort((a, b) => TEAM_ORDER.indexOf(a.short) - TEAM_ORDER.indexOf(b.short))
}

export function splitName(name = '') {
  const parts = name.trim().split(/\s+/)
  if (parts.length < 2) return [name, '']
  return [parts.slice(0, -1).join(' '), parts.at(-1)]
}

export function timeAgo(value) {
  const then = new Date(value).getTime()
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000))
  if (seconds < 45) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return `${days}d ago`
}

export function greeting(name) {
  const hour = new Date().getHours()
  const part = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
  return `Good ${part}, ${name}`
}

export function ballKind(ball) {
  if (ball === 'W') return 'wicket'
  if (ball === '6') return 'six'
  if (ball === '4') return 'four'
  if (ball === '•' || ball === '0') return 'dot'
  return 'run'
}
