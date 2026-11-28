import bcrypt from 'bcryptjs'
import { User } from '../models.js'
import { asyncHandler, publicUser, signToken } from '../middleware/auth.js'

const USERNAME = /^[a-zA-Z0-9_.@ -]+$/

function validateCredentials(body) {
  const username = String(body?.username ?? '').trim()
  const password = String(body?.password ?? '')
  if (username.length < 3 || username.length > 40 || !USERNAME.test(username)) {
    return { error: 'Username must be 3–40 characters. Letters, numbers, dots, and @ are allowed' }
  }
  if (password.length < 4) return { error: 'Password must be at least 4 characters' }
  return { username, password }
}

export const register = asyncHandler(async (req, res) => {
  const parsed = validateCredentials(req.body)
  if (parsed.error) return res.status(400).json({ error: parsed.error })

  const usernameKey = parsed.username.toLowerCase()
  const existing = await User.findOne({ usernameKey })
  if (existing) return res.status(409).json({ error: 'That username is taken' })

  const user = await User.create({
    username: parsed.username,
    usernameKey,
    passwordHash: await bcrypt.hash(parsed.password, 10),
    role: 'user',
  })

  return res.status(201).json({ token: signToken(user), user: publicUser(user) })
})

export const login = asyncHandler(async (req, res) => {
  const username = String(req.body?.username ?? '').trim().toLowerCase()
  const password = String(req.body?.password ?? '')
  const user = username ? await User.findOne({ usernameKey: username }) : null
  const matches = user ? await bcrypt.compare(password, user.passwordHash) : false
  if (!matches) return res.status(401).json({ error: 'Incorrect username or password' })
  return res.json({ token: signToken(user), user: publicUser(user) })
})

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.sub)
  if (!user) return res.status(401).json({ error: 'Account no longer exists' })
  return res.json({ user: publicUser(user) })
})
