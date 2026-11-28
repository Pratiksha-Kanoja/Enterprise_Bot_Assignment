import { Notification, Subscription } from '../models.js'
import { relevantChanges, notificationTitle } from '../lib/fields.js'
import { presentNotification } from '../routes/notifications.js'
import { pushToUser } from '../ws/hub.js'

const IGNORED = new Set(['updatedAt', 'createdAt', '__v'])

export function changedFields(change) {
  if (change.operationType === 'update') {
    const fields = { ...(change.updateDescription?.updatedFields || {}) }
    for (const key of Object.keys(fields)) {
      if (IGNORED.has(key) || key.startsWith('$')) delete fields[key]
    }
    for (const key of change.updateDescription?.removedFields || []) {
      if (!IGNORED.has(key)) fields[key] = null
    }
    return fields
  }

  if (change.operationType === 'replace' && change.fullDocument) {
    const fields = {}
    for (const [key, value] of Object.entries(change.fullDocument)) {
      if (!key.startsWith('_') && !IGNORED.has(key)) fields[key] = value
    }
    return fields
  }

  return {}
}

export async function notifySubscribers(team, updatedFields) {
  const subscriptions = await Subscription.find({ team: team._id })
  if (!subscriptions.length) return

  const documents = []
  for (const subscription of subscriptions) {
    const changes = relevantChanges(updatedFields, subscription)
    if (!changes.length) continue
    documents.push({
      user: subscription.user,
      team: team._id,
      teamShort: team.short,
      teamName: team.name,
      title: notificationTitle(changes),
      changes,
      read: false,
    })
  }

  if (!documents.length) return
  const created = await Notification.insertMany(documents)
  for (const notification of created) {
    pushToUser(notification.user, {
      type: 'notification',
      notification: presentNotification(notification),
    })
  }
  console.log(
    `Notified ${created.length} subscriber${created.length === 1 ? '' : 's'} about ${team.short}`,
  )
}
