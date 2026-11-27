# Coy — Discover

A swipe-to-match **Discover** tab for the Coy app. You see one profile card at a time, like or pass on it, and a match appears only when the like is mutual. The app never shows who liked you unless you liked them back.

Built with **React 19 + Vite** on the front end and **Node.js + Express 5** on the back end. Data is stored in a JSON file.

---

## Features

- **Swipe cards**: drag with mouse or touch, tap the ✕ / ♥ buttons, or use the ← / → arrow keys on desktop.
  - A card is committed after a 110 px drag or a quick flick. It tilts while moving, shows a LIKE / NOPE stamp, snaps back if released early, and flies off in 320 ms.
  - The next two cards wait behind the top one, so the stack looks continuous.
- **Mutual matching**: a like on a profile that has already liked you creates a match, followed by an "It's a match!" screen with both avatars and confetti.
- **Matches view**: photo, name, age, place and time since the match (for example "Matched 5m ago"), with a count badge on the Discover / Matches switch.
- **Privacy by design**: one-sided likes are never shown (see [Privacy](#privacy)).
- **Optimistic UI**: the card leaves the screen at once and comes back if the server call fails, with a short toast after each swipe.
- **Every state handled**: loading skeleton, error with Retry, and a "You're all caught up" screen with *View matches* and *Reset demo*.
- **Mobile first**: max width 480 px, safe-area padding, dark mode and reduced-motion support.
- **Safe persistence**: writes are atomic and serialized, and each profile can be swiped only once (enforced on the server).

---

## Tech stack

| Layer    | Technology                                  |
|----------|---------------------------------------------|
| Frontend | React 19 (JavaScript / JSX), Vite           |
| Backend  | Node.js, Express 5                          |
| Storage  | JSON file (`data/db.json`), created at runtime |
| Auth     | None. The app assumes one logged-in user (demo scope) |

---

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm

### Install and run

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
npm run dev
```

- Frontend: http://localhost:3000
- API: http://localhost:4000

In development, Vite forwards `/api` requests to the Express server.

### Scripts

| Command          | What it does                                                |
|------------------|-------------------------------------------------------------|
| `npm run dev`    | Starts the API (port 4000) and Vite (port 3000) together    |
| `npm run build`  | Builds the React app for production                         |
| `npm start`      | Serves the built app and the API from Express               |
| `npm run reset`  | Clears all swipes and matches (resets demo state)           |

### Test on a phone

Run `npm run dev` and open `http://<your-computer's-local-IP>:3000` on a phone connected to the same Wi-Fi network.

---

## Project structure

```
.
├── client/              # React app (Vite)
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx              # Tab bar (Home placeholder + Discover)
│       └── components/
│           ├── Discover.jsx     # Feed, swipe handling, match flow
│           ├── SwipeCard.jsx    # Draggable card, stamps, fly-off animation
│           ├── MatchModal.jsx   # "It's a match!" screen
│           ├── MatchesList.jsx  # Matches view
│           └── Avatar.jsx       # Photo with initials fallback
├── server/              # Express API
│   ├── index.js         # Express app and routes
│   ├── store.js         # JSON storage with atomic writes and a lock
│   └── seed.js          # 32 seed profiles
├── scripts/
│   └── reset.mjs        # Clears demo state
├── data/
│   └── db.json          # Created at runtime (git-ignored)
└── package.json
```

---

## API

Every route is also available under `/api/*`, which is what the React client uses.

| Method & path   | Purpose                                          | Errors |
|-----------------|--------------------------------------------------|--------|
| `GET /feed`     | Profiles the user has not swiped on yet          | –      |
| `POST /swipe`   | Records a `like` or `pass`; returns `{ matched, match? }` | `400` bad body, `404` unknown profile, `409` already swiped |
| `GET /matches`  | Mutual matches, newest first                     | –      |
| `POST /reset`   | Demo helper: clears all swipes and matches       | –      |

### Example

```bash
# Get the feed
curl http://localhost:4000/api/feed

# Like a profile
curl -X POST http://localhost:4000/api/swipe \
  -H "Content-Type: application/json" \
  -d '{"profileId": "p01", "direction": "like"}'

# List matches
curl http://localhost:4000/api/matches
```

---

## Seed data

`server/seed.js` contains **32 profiles**, each with a name, age, photo (placeholder from i.pravatar.cc), short bio, city or college, and 3 interests.

8 of them (`p01`, `p04`, `p08`, `p12`, `p16`, `p21`, `p26`, `p31`) have already liked the user. They are spread through the feed so a demo produces matches.

---

## Privacy

The core promise is: **never reveal who liked you unless the like is mutual.** It is kept in four ways:

1. Who liked the user is stored only in `server/seed.js` and is removed before any profile leaves the server.
2. The feed comes in a fixed seed order with the likers mixed in, so the order gives nothing away.
3. `POST /swipe` returns the same `{ matched: false }` for every swipe except a like that completes a mutual pair.
4. `GET /matches` returns mutual matches only.

---

## Testing

End-to-end API checks have been run against the server and pass. They cover:

- All 32 profiles returned by the feed
- No hidden field (who liked the user) leaking in any response
- A match created only on a mutual like
- `409` on a repeat swipe, `400` / `404` on bad input
- Data kept after a server restart
- 29 likes sent 10 at a time ending in exactly 7 matches (no lost or duplicate writes under concurrency)

The production build (`npm run build`) completes without errors.

---

## Deployment

The app needs a host with a **persistent disk**, because data lives in `data/db.json`. Render or Railway work well:

```bash
npm install
npm run build
npm start
```

Serverless hosts such as Vercel do not keep files between requests, so data would be lost there.

---

## Known limitations

- **Placeholder photos** come from i.pravatar.cc. If it is slow or down, cards show a coloured initial instead.
- **Single server only.** The write lock works inside one process. Running several instances would need SQLite or Postgres.
- **No authentication.** The app assumes a single logged-in user, as the demo scope requires.
- **Passed profiles never return**, as the brief requires.

## Possible next steps

- Automated API tests with `node:test` + `supertest`, run in CI
- Bundle local images instead of relying on i.pravatar.cc
- Move storage to SQLite or Postgres for multi-instance deployments
- Let a match form when the other person likes you *after* you liked them
