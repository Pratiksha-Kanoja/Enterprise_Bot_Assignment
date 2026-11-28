import { badgeInk, themeColor } from '../format'

export function TeamBadge({ short, size = 'md' }) {
  return (
    <span
      className={`badge badge-${size}`}
      style={{ background: themeColor(short), color: badgeInk(short) }}
    >
      {short}
    </span>
  )
}

export function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 18.5c1.4-2.6 3.8-4 7-4s5.6 1.4 7 4" />
    </svg>
  )
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="10" width="12" height="9" rx="2" />
      <path d="M8.5 10V8a3.5 3.5 0 0 1 7 0v2" />
    </svg>
  )
}

export function EyeIcon({ off }) {
  return off ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 3l18 18" />
      <path d="M10.6 6.2A9.7 9.7 0 0 1 12 6c5 0 8.5 4.2 9.5 6-.4.7-1.2 1.8-2.3 2.9M6.1 6.7C4.2 8 2.9 10 2.5 12c1 1.8 4.5 6 9.5 6 1.3 0 2.5-.3 3.6-.8" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  )
}
