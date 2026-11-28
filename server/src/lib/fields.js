export const TRACKED_FIELDS = [
  'name',
  'short',
  'captain',
  'headCoach',
  'homeGround',
  'titles',
  'wins',
  'losses',
  'points',
]

export const SELECTABLE_FIELDS = [
  'captain',
  'headCoach',
  'homeGround',
  'titles',
  'wins',
  'losses',
  'points',
]

export const FIELD_LABELS = {
  name: 'Name',
  short: 'Short name',
  captain: 'Captain',
  headCoach: 'Head coach',
  homeGround: 'Home ground',
  titles: 'Titles',
  wins: 'Wins',
  losses: 'Losses',
  points: 'Points',
}

const NUMERIC_FIELDS = new Set(['titles', 'wins', 'losses', 'points'])

export function relevantChanges(updatedFields, subscription) {
  const changed = Object.keys(updatedFields).filter((key) => TRACKED_FIELDS.includes(key))
  const allowed = subscription.watchAll
    ? changed
    : changed.filter((field) => (subscription.fields || []).includes(field))

  return allowed.map((field) => ({
    field,
    label: FIELD_LABELS[field] || field,
    value: updatedFields[field],
  }))
}

export function notificationTitle(changes) {
  if (changes.length === 1) return `${changes[0].label} updated`
  return `${changes.length} fields updated`
}

export function sanitizeTeamPatch(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Send a JSON object of team fields to update' }
  }

  const patch = {}
  for (const [key, value] of Object.entries(body)) {
    if (!TRACKED_FIELDS.includes(key)) {
      return { error: `Unknown field "${key}"` }
    }
    if (NUMERIC_FIELDS.has(key)) {
      const number = Number(value)
      if (!Number.isFinite(number) || number < 0) {
        return { error: `${FIELD_LABELS[key]} must be a number of 0 or more` }
      }
      patch[key] = number
      continue
    }
    const text = String(value ?? '').trim()
    if (!text) return { error: `${FIELD_LABELS[key]} cannot be empty` }
    patch[key] = key === 'short' ? text.toUpperCase() : text
  }

  if (!Object.keys(patch).length) {
    return { error: 'Provide at least one team field to update' }
  }
  return { patch }
}
