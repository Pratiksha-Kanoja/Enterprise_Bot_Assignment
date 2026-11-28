# IPL Live

Real-time IPL team updates. Register, follow franchises, and receive saved notifications when a team document changes in MongoDB. A live scorecard is pushed over a WebSocket.

Docker is not required. The API starts a local MongoDB and keeps the data in `server/.mongo`.

## Run

Terminal 1, API:

```bash
cd server
npm install
npm start
```

Terminal 2, React app:

```bash
cd client
npm install
npm start
```

Open http://localhost:3000.

Demo accounts:

| Username | Password | Role |
| --- | --- | --- |
| Rahul | rahul123 | user, already follows RCB and SRH |
| admin | admin123 | admin |

## What it covers

- Token login and registration
- All 10 IPL teams in MongoDB
- Subscribe and unsubscribe, stored across restarts
- Field-level filters, so a captain-only follow ignores other changes
- One grouped notification when several fields change together
- Notifications saved while a user is offline and shown on the next login
- Mark all notifications read
- Admin team updates at http://localhost:3000/admin
- Changes made directly in MongoDB also notify subscribers
- Live score WebSocket, fed by a ball-by-ball simulator

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account, returns a bearer token |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/teams` | All teams |
| GET | `/api/subscriptions` | Teams the user follows, including field filters |
| POST | `/api/subscriptions` | Follow a team (`teamId` or `short`) |
| PATCH | `/api/subscriptions/:teamId` | `{ watchAll: true }` or `{ watchAll: false, fields: ["captain"] }` |
| DELETE | `/api/subscriptions/:teamId` | Unfollow |
| GET | `/api/notifications` | Saved notifications, newest first |
| POST | `/api/notifications/read` | Mark all of the user’s notifications read |
| GET | `/api/match` | Current live scorecard |
| PATCH | `/api/admin/teams/:short` | Admin-only team update |
| WS | `/ws?token=` | Personal notifications and the live score |

Set `SIMULATOR=off` to stop the ball-by-ball writer. `npm run smoke` inside `server` checks field filters, grouped updates, the socket, and read state against a running API.
