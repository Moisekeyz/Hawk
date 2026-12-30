# Hawk

Hawk is a real-time one-to-one messaging app. It consists of an Express + Socket.IO backend, a PostgreSQL database (Prisma ORM), and an Expo (React Native) mobile client for iOS and Android. Authentication is handled by Clerk, and all realtime traffic runs over a custom Socket.IO server — there are no third-party messaging or push services involved.

## Features

- Email/social sign-in with Clerk (Google and Apple)
- Real-time message delivery over WebSockets
- Online presence and typing indicators
- Unread indicators and last-message previews in the chat list
- Optimistic message sending with automatic reconciliation
- Automatic user provisioning on first sign-in
- PostgreSQL via Prisma ORM (works with Neon, Supabase, or any Postgres host)
- Error monitoring and session replay via Sentry

## Project structure

```
hawk/
├── backend/    Express API + Socket.IO server + Prisma schema (Bun, TypeScript)
└── mobile/     Expo React Native app (expo-router, NativeWind)
```

## Database

The backend uses [Prisma ORM](https://www.prisma.io) with PostgreSQL. Any Postgres provider works — [Neon](https://neon.tech) is a good fit because it offers a free serverless tier.

1. Create a Neon project (or any Postgres database) and copy the connection string.
2. Put it in `backend/.env` as `DATABASE_URL`:

```
DATABASE_URL=postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/hawk?sslmode=require
```

3. Generate the client and push the schema:

```bash
cd backend
bun run db:generate   # one-time, generates the typed Prisma client
bun run db:push       # creates tables in the database
# or: bun run db:migrate  for tracked migration files
```

The schema lives in `backend/prisma/schema.prisma` with three models: `User`, `Chat`, and `Message`.

## Backend

The backend exposes a REST API under `/api` and a Socket.IO server on the same HTTP port.

### Endpoints

| Method | Route                        | Description                                  |
| ------ | ---------------------------- | -------------------------------------------- |
| GET    | `/health`                    | Health check                                 |
| POST   | `/api/auth/callback`         | Create or load the user for the caller       |
| GET    | `/api/auth/me`               | Get the current user                         |
| GET    | `/api/users`                 | List other users (max 50)                    |
| GET    | `/api/chats`                 | List the caller's chats, sorted by activity  |
| POST   | `/api/chats/with/:id`        | Get or create a 1:1 chat with a user         |
| GET    | `/api/messages/chat/:chatId` | List messages in a chat, oldest first        |

All `/api` routes except `/api/auth/callback` require a Clerk session token (`Authorization: Bearer <token>`).

### Socket events

Client → server: `join-chat`, `leave-chat`, `send-message`, `typing`.

Server → client: `online-users`, `user-online`, `user-offline`, `new-message`, `typing`, `socket-error`.

### Setup

Requirements: [Bun](https://bun.sh) and a PostgreSQL database.

```bash
cd backend
bun install
cp .env.example .env   # then fill in the values
bun run db:generate
bun run db:push
bun run dev
```

Environment variables:

```
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
PORT=3000
NODE_ENV=development
CLERK_SECRET_KEY=sk_test_...
FRONTEND_URL=http://localhost:8081
```

`FRONTEND_URL` is used for CORS and Socket.IO origin checks. For local mobile development, `http://localhost:8081` is already allowed.

Seed the database with demo users:

```bash
bun run seed
```

## Mobile app

The mobile app is built with Expo SDK 58, expo-router, NativeWind (Tailwind), TanStack Query, Zustand, and Clerk.

### Setup

Requirements: Node.js 20+ and the Expo Go app on your phone (or a development build).

```bash
cd mobile
bun install   # or npm install
cp .env.example .env   # then fill in the values
bunx expo start
```

Scan the QR code with Expo Go (iOS/Android) or press `a` / `i` for an emulator/simulator.

Environment variables (`.env` in `mobile/`):

```
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
EXPO_PUBLIC_API_URL=http://localhost:3000/api        # optional, defaults to the deployed API
EXPO_PUBLIC_SOCKET_URL=http://localhost:3000         # optional, defaults to the deployed API
```

To test against a local backend, use your machine's LAN IP instead of `localhost` (e.g. `http://192.168.1.10:3000/api`), since `localhost` on the phone refers to the phone itself.

### Testing on a physical device

1. Connect your phone and computer to the same Wi-Fi network.
2. Run `bunx expo start` in `mobile/`.
3. Scan the QR code with the camera app (Android) or Expo Go (iOS).
4. Make sure the backend is running and reachable at `EXPO_PUBLIC_API_URL` / `EXPO_PUBLIC_SOCKET_URL`.

## Clerk setup

1. Create an application at [clerk.com](https://clerk.com).
2. Enable the Google and Apple OAuth providers you want to offer.
3. Put the publishable key in the mobile `.env` and the secret key in the backend `.env`.

## Deployment

The backend is a single Bun process — deploy it anywhere that runs Bun or Node (a container, VM, or platform like Sevalla/Railway/Fly). Set `NODE_ENV=production`, `DATABASE_URL`, `CLERK_SECRET_KEY`, and `FRONTEND_URL` to the deployed API origin. A sample `Dockerfile` is included at the repository root.

## Notes and limitations

- Chats are strictly one-to-one; the API does not support groups.
- `GET /api/messages/chat/:chatId` returns all messages without pagination. Add cursor-based pagination before chats grow large.
- Online presence is tracked in memory per server instance, so it resets on restart and does not sync across multiple server replicas.
