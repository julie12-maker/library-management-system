# Deployment Guide

The application runs on three free-tier services.

```
Browser ──> Vercel (React client) ──> Render (NestJS API) ──> Neon (PostgreSQL)
```

| Component | Service | URL |
|---|---|---|
| Client | Vercel | https://library-management-system-julie-9fc6.vercel.app |
| API | Render | https://library-management-system-7n9t.onrender.com |
| Database | Neon | pooled connection string (private) |

## 1. Database (Neon)

1. Create a Neon project.
2. In the project dashboard click **Connect**, turn **Connection pooling** on (the host contains `-pooler`), and copy the connection string.
3. Remove `&channel_binding=require` from the end so it finishes with `?sslmode=require`.
4. Keep it as one line with no quotes or spaces.

## 2. API (Render)

1. Create a **Web Service** from the GitHub repo, branch `main`.
2. Set the root directory, build command and start command: `[fill in from your Render settings]`.
3. Add these environment variables:

| Key | Value |
|---|---|
| `DATABASE_URL` | pooled Neon string from step 1 |
| `JWT_SECRET` | long random string (same as local `api/.env`) |
| `JWT_EXPIRES_IN` | `1d` |
| `NODE_VERSION` | `22` |
| `CLIENT_URL` | exact Vercel URL, no trailing slash |

4. Deploy. A successful log ends with `Nest application successfully started` and the service shows **Live**.
5. Verify:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://library-management-system-7n9t.onrender.com/genres   # 200
curl -s "https://library-management-system-7n9t.onrender.com/books?limit=2"
```

## 3. Client (Vercel)

| Setting | Value |
|---|---|
| Root Directory | `client` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |
| Env var `VITE_API_URL` | Render API URL, no trailing slash |

After the first deploy, set `CLIENT_URL` on Render to the Vercel URL so CORS only allows the client. Variables added after a build only apply to the next build, so redeploy after changing them.

## 4. Post-deployment Checks

- [x] Catalog loads and search works
- [x] Register and log in
- [x] Add books to the reading list and submit
- [x] Book a space; overlapping slot is rejected
- [x] `/books/6` survives a page refresh
- [x] Librarian account can use admin pages; regular user cannot

## 5. Problems Encountered and Fixes

| Problem | Cause | Fix |
|---|---|---|
| Prisma `P1012` on Render | `DATABASE_URL` was malformed | Re-pasted the pooled Neon string as one line, starting with `postgresql://`, with no quotes or spaces |
| `P1001` (cannot reach database) on first connection | Neon free tier suspends idle databases | Retry after it wakes; first request can be slow |
| E2E tests timed out | Remote database is slower than local | Raised the test timeout to 30 seconds |
| Deep links such as `/books/6` returned 404 on refresh | Static host has no route for client-side paths | Added a rewrite rule sending all paths to `index.html` `[file: client/vercel.json]` |
| Vercel build failed with `syntax error near unexpected token '('` | Install Command field held the literal text `npm install (default)` | Replaced it with `npm install` in Settings, Build and Deployment, then redeployed |
| Possible pooled-connection migration issues (advisory lock, timeout) | `prisma migrate deploy` over a pooled connection | `[Did not occur. If it does, add a direct (non-pooled) URL for migrations.]` |

## 6. Known Limitations

- Render free plan sleeps when idle, so the first request can take about a minute.
- Neon free tier also suspends idle databases.
- The Vercel project uses the Hobby plan.

## 7. Redeploying

Pushes to `main` redeploy both Render and Vercel automatically. To redeploy manually, use **Manual Deploy** on Render or **Redeploy** on a deployment in Vercel.
