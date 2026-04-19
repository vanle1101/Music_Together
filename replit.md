# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Music Together — a Vietnamese real-time collaborative YouTube music listening app.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Clerk (optional — Google OAuth when `CLERK_PUBLISHABLE_KEY` secret is set, guest-only mode when not set)
- **WebSocket**: ws library
- **Frontend**: React + Vite + TailwindCSS + Wouter + TanStack Query

## Artifacts

### music-together (web)
- React + Vite frontend at `/`
- Port: 22338
- Vietnamese UI with vintage warm parchment theme
- Peach blossom click effect
- Guest mode + Clerk OAuth

### api-server (api)
- Express 5 backend at `/api`, `/ws`, `/__clerk`
- Port: 8080
- Routes: `/api/rooms`, `/api/youtube/search`, `/api/youtube/video/:id`
- WebSocket at `/ws` for real-time sync
- Clerk proxy at `/__clerk`

## Key Features

- Real-time synchronized YouTube playback via WebSocket
- Room creation / joining (4-char code or link)
- Shared playlist with host / democracy control modes
- Live chat with emoji picker
- Daily streak system with freeze slots
- Repeat/shuffle modes
- Share room with QR code
- Screenshot room card (html-to-image)

## Database Tables

- `rooms` — id, host_name, room_name, created_at
- `room_sessions` — room_id, session_date (for streak tracking)
- `room_streak_freezes` — room_id, frozen_date (auto-applied freeze slots)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
