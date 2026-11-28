import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, getToken } from '../api'
import { useAuth } from '../auth'
import { greeting, sortTeams } from '../format'
import { Scorecard } from '../components/Scorecard'
import { TeamCard } from '../components/TeamCard'
import { NotificationsPanel } from '../components/NotificationsPanel'
import { Discover, Insights } from '../components/Insights'

export function Dashboard() {
  const { user, logout } = useAuth()
  const [teams, setTeams] = useState([])
  const [subscriptions, setSubscriptions] = useState([])
  const [totalTeams, setTotalTeams] = useState(10)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [match, setMatch] = useState(null)
  const [filter, setFilter] = useState('all')
  const [connected, setConnected] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    Promise.all([api.teams(), api.subscriptions(), api.notifications(), api.match()])
      .then(([teamData, subData, noteData, matchData]) => {
        if (ignore) return
        setTeams(sortTeams(teamData.teams))
        setSubscriptions(subData.subscriptions)
        setTotalTeams(subData.totalTeams)
        setNotifications(noteData.notifications)
        setUnreadCount(noteData.unreadCount)
        setMatch((current) => current || matchData.match)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
    return () => { ignore = true }
  }, [])

  useEffect(() => {
    const token = getToken()
    if (!token) return undefined
    let socket
    let stopped = false
    let retry

    function connect() {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
      const host = process.env.NODE_ENV === 'development' ? 'localhost:4000' : window.location.host
      socket = new WebSocket(`${protocol}://${host}/ws?token=${encodeURIComponent(token)}`)
      socket.onopen = () => setConnected(true)
      socket.onclose = () => {
        setConnected(false)
        if (!stopped) retry = setTimeout(connect, 2000)
      }
      socket.onmessage = (event) => {
        const message = JSON.parse(event.data)
        if (message.type === 'score') setMatch(message.match)
        if (message.type === 'notification') {
          setNotifications((current) => [message.notification, ...current.filter((item) => item.id !== message.notification.id)])
          setUnreadCount((count) => count + 1)
        }
        if (message.type === 'read') {
          setNotifications((current) => current.map((item) => ({ ...item, read: true })))
          setUnreadCount(0)
        }
      }
    }

    connect()
    return () => {
      stopped = true
      clearTimeout(retry)
      socket?.close()
    }
  }, [user?.id])

  const followedIds = new Set(subscriptions.map((team) => team.id))
  const discover = teams.filter((team) => !followedIds.has(team.id))
  const followedLive = subscriptions.some((team) => team.short === match?.battingTeam?.short)

  async function follow(team) {
    setBusyId(team.id)
    setError('')
    try {
      const data = await api.subscribe(team.id)
      setSubscriptions((current) => [...current, data.subscription])
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function unfollow(team) {
    setBusyId(team.id)
    setError('')
    try {
      await api.unsubscribe(team.id)
      setSubscriptions((current) => current.filter((item) => item.id !== team.id))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function watch(team, watchAll, fields) {
    setBusyId(team.id)
    setError('')
    try {
      const data = await api.updateSubscription(team.id, { watchAll, fields })
      setSubscriptions((current) => current.map((item) => (item.id === team.id ? data.subscription : item)))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function markRead() {
    setError('')
    try {
      await api.markRead()
      setNotifications((current) => current.map((item) => ({ ...item, read: true })))
      setUnreadCount(0)
    } catch (err) {
      setError(err.message)
    }
  }

  const status = unreadCount
    ? `${unreadCount} unread`
    : 'all caught up'

  return (
    <main className="dash">
      <div className="shell">
        <header className="topbar">
          <div className="brand-lockup">
            <strong>IPL Live</strong>
            <span className={connected ? 'stream on' : 'stream'}>{connected ? 'Stream live' : 'Reconnecting'}</span>
          </div>
          <div className="account">
            {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
            <span className="avatar">{user.username.slice(0, 1).toUpperCase()}</span>
            <span>{user.username}</span>
            <button type="button" className="text-button" onClick={logout}>Log out</button>
          </div>
        </header>

        <div className="hello">
          <h1>{greeting(user.username)}</h1>
          <p>Following {subscriptions.length} {subscriptions.length === 1 ? 'team' : 'teams'} · {status}</p>
        </div>

        {error && <p className="banner" role="alert">{error}</p>}

        <div className="layout">
          <div className="column">
            <Scorecard match={match} followed={followedLive} />

            <section className="block">
              <header className="block-head">
                <h2>My teams</h2>
                <span>{subscriptions.length} of {totalTeams} subscribed</span>
              </header>
              {subscriptions.length === 0 && (
                <p className="empty-card">Follow a team below. Updates are saved for the next time you log in.</p>
              )}
              <div className="team-grid">
                {subscriptions.map((team) => (
                  <TeamCard
                    key={team.id}
                    team={team}
                    busy={busyId === team.id}
                    onUnfollow={unfollow}
                    onWatch={watch}
                  />
                ))}
              </div>
            </section>

            <Insights teams={teams} subscribed={subscriptions} />
            <Discover teams={discover} onFollow={follow} busyId={busyId} />
          </div>

          <NotificationsPanel
            items={notifications}
            filter={filter}
            unreadCount={unreadCount}
            onFilter={setFilter}
            onMarkRead={markRead}
          />
        </div>
      </div>
    </main>
  )
}
