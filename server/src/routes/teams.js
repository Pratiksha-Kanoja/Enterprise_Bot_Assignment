import mongoose from 'mongoose'
import { Subscription, Team } from '../models.js'
import { asyncHandler } from '../middleware/auth.js'
import { SELECTABLE_FIELDS } from '../lib/fields.js'

export function presentTeam(team) {
  return {
    id: String(team._id),
    name: team.name,
    short: team.short,
    city: team.city,
    captain: team.captain,
    headCoach: team.headCoach,
    homeGround: team.homeGround,
    titles: team.titles,
    wins: team.wins,
    losses: team.losses,
    points: team.points,
  }
}

export async function findTeam(idOrShort) {
  const value = String(idOrShort || '')
  if (mongoose.isValidObjectId(value)) {
    const byId = await Team.findById(value)
    if (byId) return byId
  }
  return Team.findOne({ short: value.toUpperCase() })
}

export const listTeams = asyncHandler(async (_req, res) => {
  const teams = await Team.find().sort({ name: 1 })
  res.json({ teams: teams.map(presentTeam) })
})

function presentSubscription(subscription, team) {
  return {
    ...presentTeam(team),
    watchAll: subscription.watchAll,
    fields: subscription.fields,
    subscribedAt: subscription.createdAt,
  }
}

export const listSubscriptions = asyncHandler(async (req, res) => {
  const subscriptions = await Subscription.find({ user: req.user.sub }).sort({ createdAt: 1 })
  const teams = await Team.find({ _id: { $in: subscriptions.map((item) => item.team) } })
  const byId = new Map(teams.map((team) => [String(team._id), team]))
  const items = subscriptions
    .map((subscription) => {
      const team = byId.get(String(subscription.team))
      return team ? presentSubscription(subscription, team) : null
    })
    .filter(Boolean)
  res.json({ subscriptions: items, totalTeams: await Team.countDocuments() })
})

export const subscribe = asyncHandler(async (req, res) => {
  const team = await findTeam(req.body?.teamId || req.body?.short)
  if (!team) return res.status(404).json({ error: 'Team not found' })

  const existing = await Subscription.findOne({ user: req.user.sub, team: team._id })
  if (existing) return res.status(409).json({ error: 'You already follow this team' })

  const subscription = await Subscription.create({
    user: req.user.sub,
    team: team._id,
    watchAll: true,
    fields: [],
  })
  res.status(201).json({ subscription: presentSubscription(subscription, team) })
})

export const updateSubscription = asyncHandler(async (req, res) => {
  const team = await findTeam(req.params.teamId)
  if (!team) return res.status(404).json({ error: 'Team not found' })

  const subscription = await Subscription.findOne({ user: req.user.sub, team: team._id })
  if (!subscription) return res.status(404).json({ error: 'You do not follow this team' })

  const watchAll = Boolean(req.body?.watchAll)
  let fields = []
  if (!watchAll) {
    fields = Array.isArray(req.body?.fields) ? [...new Set(req.body.fields)] : []
    if (!fields.length || fields.some((field) => !SELECTABLE_FIELDS.includes(field))) {
      return res.status(400).json({ error: 'Choose at least one valid field to follow' })
    }
  }

  subscription.watchAll = watchAll
  subscription.fields = fields
  await subscription.save()
  res.json({ subscription: presentSubscription(subscription, team) })
})

export const unsubscribe = asyncHandler(async (req, res) => {
  const team = await findTeam(req.params.teamId)
  if (!team) return res.status(404).json({ error: 'Team not found' })
  const result = await Subscription.deleteOne({ user: req.user.sub, team: team._id })
  if (!result.deletedCount) return res.status(404).json({ error: 'You do not follow this team' })
  res.json({ ok: true })
})
