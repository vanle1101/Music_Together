<div align="center">
  <img src="artifacts/music-together/public/logo.svg" width="88" alt="Music Together logo" />

  # Music Together

  **Synchronized YouTube listening rooms with real-time chat.**

  Create a room, invite friends, build a shared queue, and keep every listener in sync.

  [![React](https://img.shields.io/badge/React-19-149ECA?logo=react)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
  [![pnpm](https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
  [![License](https://img.shields.io/badge/license-MIT-2ea44f)](LICENSE)
</div>

![Music Together preview](artifacts/music-together/public/opengraph.jpg)

## Highlights

- **Synchronized playback** — play, pause, seek, skip, repeat, and shuffle changes are broadcast through WebSockets.
- **Collaborative queue** — search YouTube, paste video links, reorder tracks, and enable democracy mode for shared control.
- **Live chat** — messages, emoji, images, voice notes, avatars, notifications, and a floating fullscreen chat.
- **Flexible rooms** — short four-character invite codes, custom room names, themes, backgrounds, recent-room history, and permanent room closing.
- **Mobile-first controls** — responsive player and playlist views with background-playback support.
- **Listening streaks** — room sessions, consecutive-day tracking, and automatic streak recovery.
- **Optional authentication** — run instantly in guest mode or add Clerk for Google sign-in and persistent profiles.

## Architecture

```text
Music Together
├── artifacts/
│   ├── music-together/       React + Vite web client
│   └── api-server/           Express REST API + WebSocket server
├── lib/
│   ├── api-spec/             OpenAPI source and Orval configuration
│   ├── api-client-react/     Generated React Query client
│   ├── api-zod/              Generated request/response validators
│   └── db/                   Drizzle ORM schema and PostgreSQL client
└── scripts/                  Replit post-merge automation
```

The OpenAPI document is the contract between the web client and API. Orval generates the typed React Query client and Zod validators, while WebSockets carry room state, playback events, and chat messages.

## Tech stack

| Layer | Technology |
| --- | --- |
| Web | React 19, Vite, TypeScript, Tailwind CSS |
| State and routing | TanStack Query, Wouter |
| API | Express 5, Zod, OpenAPI, Orval |
| Real-time | WebSocket (`ws`) |
| Database | PostgreSQL, Drizzle ORM |
| Authentication | Clerk (optional) |
| Media | YouTube IFrame Player API |
| Tooling | pnpm workspaces, esbuild, Prettier |

## Getting started

### Prerequisites

- Node.js 20 or newer
- pnpm 11
- PostgreSQL

### Installation

```bash
git clone https://github.com/vanle1101/Music_Together.git
cd Music_Together
pnpm install
cp .env.example .env
```

Update `DATABASE_URL` in `.env`, then create the schema and start both applications:

```bash
pnpm db:push
pnpm dev
```

The web client opens at `http://localhost:5173`; the API listens on `http://localhost:8080`.

On Windows PowerShell, create the environment file with:

```powershell
Copy-Item .env.example .env
```

## Configuration

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string |
| `PORT` | No | `8080` | API and WebSocket port |
| `WEB_PORT` | No | `5173` | Vite development/preview port |
| `BASE_PATH` | No | `/` | Web application base path |
| `LOG_LEVEL` | No | `info` | API log level |
| `CLERK_SECRET_KEY` | No | — | Enables the Clerk backend proxy |
| `VITE_CLERK_PUBLISHABLE_KEY` | No | — | Enables Clerk in the web client |
| `VITE_CLERK_PROXY_URL` | No | `/api/__clerk` | Clerk frontend API proxy path |

When Clerk variables are empty, Music Together automatically runs in guest mode.

## Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Run the API and web client together |
| `pnpm dev:api` | Run only the API server |
| `pnpm dev:web` | Run only the web client |
| `pnpm build` | Type-check and build every workspace package |
| `pnpm typecheck` | Type-check shared libraries and applications |
| `pnpm db:push` | Apply the Drizzle schema to PostgreSQL |
| `pnpm generate:api` | Regenerate clients and validators from OpenAPI |

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/healthz` | Service health |
| `POST` | `/api/rooms` | Create a listening room |
| `GET` | `/api/rooms/:roomId` | Read room metadata |
| `DELETE` | `/api/rooms/:roomId` | Permanently close a room |
| `GET` | `/api/rooms/:roomId/streak` | Read listening streak data |
| `GET` | `/api/youtube/search?q=...` | Search YouTube |
| `WS` | `/ws?roomId=...` | Room state, playback, and chat events |

## License

Released under the [MIT License](LICENSE).
