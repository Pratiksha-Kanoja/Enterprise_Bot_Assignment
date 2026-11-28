import express from 'express'
import http from 'http'
import path from 'path'
import cors from 'cors'
import { fileURLToPath } from 'url'
import { config } from './config.js'
import { connectDb, stopDb } from './db.js'
import { seed } from './seed.js'
import { attachWebsocket } from './ws/hub.js'
import { closeStreams, watchChanges } from './services/changeStreams.js'
import { startSimulator, stopSimulator } from './services/simulator.js'
import { requireAuth } from './middleware/auth.js'
import { login, me, register } from './routes/auth.js'
import {
  listSubscriptions,
  listTeams,
  subscribe,
  unsubscribe,
  updateSubscription,
} from './routes/teams.js'
import { listNotifications, markAllRead } from './routes/notifications.js'
import { updateTeam } from './routes/admin.js'
import { getLiveMatch } from './routes/match.js'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.post('/api/auth/register', register)
app.post('/api/auth/login', login)
app.get('/api/auth/me', requireAuth, me)

app.get('/api/teams', requireAuth, listTeams)
app.get('/api/subscriptions', requireAuth, listSubscriptions)
app.post('/api/subscriptions', requireAuth, subscribe)
app.patch('/api/subscriptions/:teamId', requireAuth, updateSubscription)
app.delete('/api/subscriptions/:teamId', requireAuth, unsubscribe)

app.get('/api/notifications', requireAuth, listNotifications)
app.post('/api/notifications/read', requireAuth, markAllRead)

app.get('/api/match', requireAuth, getLiveMatch)
app.patch('/api/admin/teams/:short', ...updateTeam)

const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/build')
app.use(express.static(clientDist))
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/ws')) return next()
  res.sendFile(path.join(clientDist, 'index.html'), (error) => {
    if (error) next()
  })
})

app.use((error, _req, res, _next) => {
  console.error(error)
  if (error?.code === 11000) return res.status(409).json({ error: 'That value is already in use' })
  res.status(500).json({ error: 'Something went wrong' })
})

const server = http.createServer(app)

async function main() {
  await connectDb()
  await seed()
  attachWebsocket(server)
  watchChanges()
  startSimulator()
  server.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`)
  })
}

let shuttingDown = false

async function shutdown() {
  if (shuttingDown) {
    process.exit(1)
    return
  }
  shuttingDown = true
  stopSimulator()
  closeStreams()
  await new Promise((resolve) => server.close(resolve))
  await stopDb()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
