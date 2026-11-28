import { asyncHandler, requireAdmin, requireAuth } from '../middleware/auth.js'
import { sanitizeTeamPatch } from '../lib/fields.js'
import { findTeam, presentTeam } from './teams.js'

export const updateTeam = [
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const team = await findTeam(req.params.short)
    if (!team) return res.status(404).json({ error: 'Team not found' })

    const { patch, error } = sanitizeTeamPatch(req.body)
    if (error) return res.status(400).json({ error })

    const updated = await team.constructor.findByIdAndUpdate(
      team._id,
      { $set: patch },
      { new: true },
    )
    res.json({ team: presentTeam(updated) })
  }),
]
