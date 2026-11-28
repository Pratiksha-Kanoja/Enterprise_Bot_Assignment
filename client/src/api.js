export const TOKEN_KEY = 'ipl_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export async function request(path, { method = 'GET', body } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const response = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed')
    error.status = response.status
    throw error
  }
  return data
}

export const api = {
  register: (body) => request('/api/auth/register', { method: 'POST', body }),
  login: (body) => request('/api/auth/login', { method: 'POST', body }),
  me: () => request('/api/auth/me'),
  teams: () => request('/api/teams'),
  subscriptions: () => request('/api/subscriptions'),
  subscribe: (teamId) => request('/api/subscriptions', { method: 'POST', body: { teamId } }),
  updateSubscription: (teamId, body) => request(`/api/subscriptions/${teamId}`, { method: 'PATCH', body }),
  unsubscribe: (teamId) => request(`/api/subscriptions/${teamId}`, { method: 'DELETE' }),
  notifications: () => request('/api/notifications'),
  markRead: () => request('/api/notifications/read', { method: 'POST' }),
  match: () => request('/api/match'),
  updateTeam: (short, body) => request(`/api/admin/teams/${short}`, { method: 'PATCH', body }),
}
