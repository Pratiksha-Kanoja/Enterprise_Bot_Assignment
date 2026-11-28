import { WebSocket } from 'ws'

const base = process.env.API_URL || 'http://127.0.0.1:4000'

async function request(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(`${method} ${path} -> ${response.status} ${data.error || ''}`)
  return data
}

async function waitFor(label, fn, attempts = 20) {
  let last
  for (let i = 0; i < attempts; i += 1) {
    last = await fn()
    if (last) return last
    await new Promise((resolve) => setTimeout(resolve, 300))
  }
  throw new Error(`Timed out waiting for ${label}`)
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

const username = `smoke${Date.now()}`
const admin = await request('/api/auth/login', {
  method: 'POST',
  body: { username: 'admin', password: 'admin123' },
})
const user = await request('/api/auth/register', {
  method: 'POST',
  body: { username, password: 'secret1' },
})

await request('/api/subscriptions', {
  method: 'POST',
  token: user.token,
  body: { short: 'CSK' },
})
await request('/api/subscriptions/CSK', {
  method: 'PATCH',
  token: user.token,
  body: { watchAll: false, fields: ['captain'] },
})

const original = (await request('/api/teams', { token: admin.token })).teams.find((team) => team.short === 'CSK')

await request('/api/admin/teams/CSK', {
  method: 'PATCH',
  token: admin.token,
  body: { captain: 'Smoke Captain', wins: Number(original.wins) + 1, points: Number(original.points) + 2 },
})

const first = await waitFor('captain-only notification', async () => {
  const data = await request('/api/notifications', { token: user.token })
  return data.notifications.length === 1 ? data : null
})
assert(first.notifications[0].changes.length === 1, 'field subscription should hide wins and points')
assert(first.notifications[0].changes[0].field === 'captain', 'only captain should be listed')
assert(first.notifications[0].title === 'Captain updated', 'single field title')

await request('/api/admin/teams/CSK', {
  method: 'PATCH',
  token: admin.token,
  body: { losses: Number(original.losses) + 1 },
})
await new Promise((resolve) => setTimeout(resolve, 1200))
const stillOne = await request('/api/notifications', { token: user.token })
assert(stillOne.notifications.length === 1, 'unfollowed fields must not create a notification')

await request('/api/subscriptions/CSK', {
  method: 'PATCH',
  token: user.token,
  body: { watchAll: true },
})
await request('/api/admin/teams/CSK', {
  method: 'PATCH',
  token: admin.token,
  body: { homeGround: 'Chepauk', points: Number(original.points) + 4 },
})

const grouped = await waitFor('grouped notification', async () => {
  const data = await request('/api/notifications', { token: user.token })
  return data.notifications.length === 2 ? data : null
})
const latest = grouped.notifications[0]
assert(latest.changes.length === 2, 'one update must produce one notification with every changed field')
assert(latest.title === '2 fields updated', 'grouped title')

const socketResult = await new Promise((resolve, reject) => {
  const socket = new WebSocket(`${base.replace(/^http/, 'ws')}/ws?token=${user.token}`)
  let started = false
  const timer = setTimeout(() => {
    socket.close()
    reject(new Error('Timed out waiting for a live socket notification'))
  }, 8000)
  socket.on('message', (raw) => {
    const message = JSON.parse(String(raw))
    if (message.type === 'score' && !started) {
      started = true
      request('/api/admin/teams/CSK', {
        method: 'PATCH',
        token: admin.token,
        body: { captain: original.captain },
      }).catch(reject)
    }
    if (message.type === 'notification') {
      clearTimeout(timer)
      socket.close()
      resolve(message.notification)
    }
  })
  socket.on('error', reject)
})
assert(socketResult.changes.some((change) => change.field === 'captain'), 'socket payload should include the changed field')

const read = await request('/api/notifications/read', { method: 'POST', token: user.token })
assert(read.updated >= 1, 'mark read should update stored notifications')
const afterRead = await request('/api/notifications', { token: user.token })
assert(afterRead.unreadCount === 0, 'notifications should stay read after refresh')

await request('/api/admin/teams/CSK', {
  method: 'PATCH',
  token: admin.token,
  body: {
    captain: original.captain,
    wins: original.wins,
    losses: original.losses,
    points: original.points,
    homeGround: original.homeGround,
  },
})

console.log(`Smoke test passed for ${username}`)
