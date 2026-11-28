import { Match, Team } from '../models.js'
import { presentMatch } from '../lib/matchState.js'
import { broadcast } from '../ws/hub.js'
import { changedFields, notifySubscribers } from './notifier.js'

let teamStream
let matchStream
let retryTimer

export function watchChanges() {
  closeStreams()

  try {
    teamStream = Team.watch([{ $match: { operationType: { $in: ['update', 'replace'] } } }], {
      fullDocument: 'updateLookup',
    })
    matchStream = Match.watch([{ $match: { operationType: { $in: ['update', 'replace', 'insert'] } } }], {
      fullDocument: 'updateLookup',
    })
  } catch (error) {
    scheduleRetry(error)
    return
  }

  teamStream.on('change', async (change) => {
    try {
      const fields = changedFields(change)
      if (!Object.keys(fields).length || !change.fullDocument) return
      await notifySubscribers(change.fullDocument, fields)
    } catch (error) {
      console.error('Team change handler failed', error)
    }
  })

  matchStream.on('change', (change) => {
    if (!change.fullDocument || change.fullDocument.key !== 'live') return
    broadcast({ type: 'score', match: presentMatch(change.fullDocument) })
  })

  for (const stream of [teamStream, matchStream]) {
    stream.on('error', (error) => {
      console.error('Change stream error:', error.message)
      scheduleRetry(error)
    })
  }

  console.log('Watching MongoDB change streams')
}

function scheduleRetry(error) {
  console.error(
    `Change streams unavailable (${error.message}). MongoDB must run as a replica set. Retrying in 5s.`,
  )
  closeStreams()
  clearTimeout(retryTimer)
  retryTimer = setTimeout(watchChanges, 5000)
}

export function closeStreams() {
  for (const stream of [teamStream, matchStream]) {
    if (!stream) continue
    stream.removeAllListeners()
    stream.close().catch(() => {})
  }
  teamStream = undefined
  matchStream = undefined
}
