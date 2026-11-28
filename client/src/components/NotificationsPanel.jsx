import { timeAgo } from '../format'
import { TeamBadge } from './ui'

export function NotificationsPanel({ items, filter, unreadCount, onFilter, onMarkRead }) {
  const visible = filter === 'unread' ? items.filter((item) => !item.read) : items

  return (
    <aside className="notes">
      <header className="notes-head">
        <h2>Notifications</h2>
        <button type="button" className="text-button" onClick={onMarkRead} disabled={!unreadCount}>
          Mark all read
        </button>
      </header>
      <div className="filters" role="tablist" aria-label="Notification filter">
        <button type="button" className={filter === 'all' ? 'on' : ''} onClick={() => onFilter('all')}>
          All <em>{items.length}</em>
        </button>
        <button type="button" className={filter === 'unread' ? 'on' : ''} onClick={() => onFilter('unread')}>
          Unread <em>{unreadCount}</em>
        </button>
      </div>
      <div className="note-list">
        {visible.length === 0 && (
          <p className="empty-copy">{filter === 'unread' ? 'No unread notifications.' : 'Notifications will show up here.'}</p>
        )}
        {visible.map((item) => (
          <article key={item.id} className={item.read ? 'note' : 'note unread'}>
            <div className="note-title">
              <TeamBadge short={item.teamShort} size="sm" />
              <strong>{item.title}</strong>
              {!item.read && <i className="unread-dot" aria-label="Unread" />}
            </div>
            <ul>
              {item.changes.map((change) => (
                <li key={change.field}>
                  {item.changes.length > 1 && <span>{change.label}</span>}
                  <b>{String(change.value)}</b>
                </li>
              ))}
            </ul>
            <p>{item.teamName} · {timeAgo(item.createdAt)}</p>
          </article>
        ))}
      </div>
    </aside>
  )
}
