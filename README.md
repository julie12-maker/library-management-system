# Library Management System

A full-stack web application for browsing a library catalog, managing a reading list, and booking study spaces. Librarians get admin tools to manage books and spaces.

## Live Demo

| Part | URL |
|---|---|
| Client (Vercel) | https://library-management-system-julie-9fc6.vercel.app |
| API (Render) | https://library-management-system-7n9t.onrender.com |

> The API runs on Render's free plan, so the first request after a period of inactivity can take about a minute while the service wakes up.

**Demo accounts**

| Role | Email | Password |
|---|---|---|
| Librarian | `patron@test.com` | `[add the password you use]` |
| Patron | register a new account on the site | |

## Features

- Browse the catalog with search and genre filtering
- Register and log in (JWT authentication)
- Add books to a reading list and submit it, which updates available copies
- Book study spaces by time slot, with overlapping bookings rejected
- Librarian-only pages to manage books and spaces, blocked for regular users
- Deep links such as `/books/6` work on refresh

## Tech Stack

| Layer | Technology |
|---|---|
| Client | React, Vite, `[TypeScript / JavaScript]` |
| API | NestJS (Node 22) |
| ORM | Prisma |
| Database | PostgreSQL on Neon (pooled connection) |
| Auth | JWT |
| Hosting | Vercel (client), Render (API), Neon (database) |

## Project Structure

```
library-management-system/
├── api/      NestJS API, Prisma schema and migrations
├── client/   React + Vite front end
└── docs      README.md, DEPLOYMENT.md, CONTRIBUTIONS.md
```

## Getting Started Locally

### Prerequisites

- Node.js 22
- A PostgreSQL database (a free Neon project works)

### 1. Clone

```bash
git clone https://github.com/julie12-maker/library-management-system.git
cd library-management-system
```

### 2. Run the API

```bash
cd api
npm install
cp .env.example .env     # then fill in the values below
npx prisma migrate deploy
npm run seed             # [if you have a seed script]
npm run start:dev
```

`api/.env`:

```
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
JWT_SECRET=a-long-random-string
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

### 3. Run the client

```bash
cd client
npm install
npm run dev
```

`client/.env`:

```
VITE_API_URL=http://localhost:3000
```

Open http://localhost:5173.

## Environment Variables

| Variable | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | API | Postgres connection string |
| `JWT_SECRET` | API | Secret used to sign tokens |
| `JWT_EXPIRES_IN` | API | Token lifetime, e.g. `1d` |
| `CLIENT_URL` | API | Allowed CORS origin(s), comma-separated |
| `NODE_VERSION` | Render | Set to `22` |
| `VITE_API_URL` | Client | Base URL of the API, no trailing slash |

Never commit real `.env` files.

## API Overview

| Method | Route | Description |
|---|---|---|
| GET | `/genres` | List genres |
| GET | `/books?limit=&page=&search=` | Paginated catalog |
| GET | `/books/:id` | Single book |
| POST | `/auth/register`, `/auth/login` | `[confirm route names]` |
| | reading list and space booking routes | `[list your routes]` |

## Testing

```bash
cd api
npm test            # unit tests
npm run test:e2e    # end-to-end tests (30s timeout for the remote database)
```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the full steps and problems resolved.

## Team

See [CONTRIBUTIONS.md](./CONTRIBUTIONS.md).
