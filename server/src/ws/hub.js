import jwt from 'jsonwebtoken'
import { WebSocketServer } from 'ws'
import { config } from '../config.js'
import { Match } from '../models.js'
import { presentMatch } from '../lib/matchState.js'

const clients = new Map()

export function pushToUser(userId, payload) {
  const sockets = clients.get(String(userId))
  if (!sockets) return
  const message = JSON.stringify(payload)
  for (const socket of sockets) {
    if (socket.readyState === 1) socket.send(message)
  }
}

export function broadcast(payload) {
  const message = JSON.stringify(payload)
  for (const sockets of clients.values()) {
    for (const socket of sockets) {
      if (socket.readyState === 1) socket.send(message)
    }
  }
}

export function attachWebsocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws' })

  wss.on('connection', async (socket, request) => {
    let user
    try {
      const url = new URL(request.url, 'http://localhost')
      user = jwt.verify(url.searchParams.get('token') || '', config.jwtSecret)
    } catch {
      socket.close(4001, 'Unauthorized')
      return
    }

    const userId = String(user.sub)
    if (!clients.has(userId)) clients.set(userId, new Set())
    clients.get(userId).add(socket)

    socket.on('close', () => {
      const sockets = clients.get(userId)
      if (!sockets) return
      sockets.delete(socket)
      if (!sockets.size) clients.delete(userId)
    })

    const match = await Match.findOne({ key: 'live' }).lean()
    if (match && socket.readyState === 1) {
      socket.send(JSON.stringify({ type: 'score', match: presentMatch(match) }))
    }
  })

  return wss
}
