import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, getToken, setToken } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      setReady(true)
      return
    }
    api.me()
      .then((data) => setUser(data.user))
      .catch(() => setToken(null))
      .finally(() => setReady(true))
  }, [])

  const value = useMemo(() => ({
    user,
    ready,
    async login(body) {
      const data = await api.login(body)
      setToken(data.token)
      setUser(data.user)
      return data.user
    },
    async register(body) {
      const data = await api.register(body)
      setToken(data.token)
      setUser(data.user)
      return data.user
    },
    logout() {
      setToken(null)
      setUser(null)
    },
  }), [user, ready])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
