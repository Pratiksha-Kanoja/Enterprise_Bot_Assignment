import { Match } from '../models.js'
import { asyncHandler } from '../middleware/auth.js'
import { presentMatch } from '../lib/matchState.js'

export const getLiveMatch = asyncHandler(async (_req, res) => {
  const match = await Match.findOne({ key: 'live' }).lean()
  if (!match) return res.status(404).json({ error: 'No live match' })
  res.json({ match: presentMatch(match) })
})
