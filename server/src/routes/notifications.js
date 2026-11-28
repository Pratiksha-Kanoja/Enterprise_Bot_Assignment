import { Notification } from '../models.js'
import { asyncHandler } from '../middleware/auth.js'
import { pushToUser } from '../ws/hub.js'

export function presentNotification(notification) {
  return {
    id: String(notification._id),
    teamId: notification.team ? String(notification.team) : null,
    teamShort: notification.teamShort,
    teamName: notification.teamName,
    title: notification.title,
    changes: notification.changes || [],
    read: Boolean(notification.read),
    createdAt: notification.createdAt,
  }
}

export const listNotifications = asyncHandler(async (req, res) => {
  const query = { user: req.user.sub }
  if (req.query.unread === 'true') query.read = false
  const [notifications, unreadCount] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).limit(100),
    Notification.countDocuments({ user: req.user.sub, read: false }),
  ])
  res.json({
    notifications: notifications.map(presentNotification),
    unreadCount,
  })
})

export const markAllRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { user: req.user.sub, read: false },
    { $set: { read: true } },
  )
  pushToUser(req.user.sub, { type: 'read' })
  res.json({ updated: result.modifiedCount })
})
