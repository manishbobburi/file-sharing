# FileShare

A secure cloud file storage and sharing application built with React, TypeScript, Express, MongoDB, and Cloudflare R2. Files are uploaded and downloaded directly between the browser and a private R2 bucket using short-lived presigned URLs so file bytes never pass through the API server.

---

## Features

- **Authentication & Session Management**
  - Sign up, login, and logout with bcrypt password hashing (cost 12)
  - Short-lived JWT access tokens (15 min, stored in memory only)
  - Long-lived `httpOnly` refresh token cookies (7 days) with SHA-256 token hashing in MongoDB, automatic rotation, and reuse detection
- **Direct-to-R2 File Storage**
  - Multi-file upload queue (up to 3 concurrent uploads) with per-file progress tracking
  - Direct browser-to-Cloudflare R2 uploads via presigned `PUT` URLs
  - Server-side verification on completion: `HeadObject` size/MIME check, 4 KB ranged `GET` magic-byte validation, and atomic 100 MB per-user quota enforcement
  - Max 20 MB per file with an extension + MIME allow-list (blocking executable/XSS-prone types such as `.svg`, `.html`, `.js`, `.exe`, `.sh`)
  - Paginated file list, inline image/PDF preview, presigned attachment downloads, and cascade delete (R2 object → share links → file record → quota decrement)
- **Public Share Links**
  - Generate unguessable 192-bit random share tokens with configurable expiry (`1h`, `1d`, `7d`, `30d`, or `never`)
  - Public `/s/:token` page (no login required) with file metadata, inline preview for images/PDFs, and download button
  - Download counter incremented only on explicit download (`POST`), not on preview
  - Soft-revoke links early while preserving download history; expiry and revocation checked at access time (`410 Gone`)
- **UI & Developer Tooling**
  - Monochromatic black-to-white UI built with shadcn/ui and Tailwind CSS v4, with Light / Dark / System theme switcher
  - Husky `pre-commit` hook running ESLint on staged `server/` and `client/` changes

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, React Router, Axios, TanStack Query, React Hook Form + Zod
- **Backend:** Node.js, Express, TypeScript, Mongoose (MongoDB), Zod, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `file-type`, `bcryptjs`, `jsonwebtoken`, `helmet`, `express-rate-limit`, `express-mongo-sanitize`
- **Storage & Hosting:** Cloudflare R2 (private bucket), Vercel (frontend), Render / Railway (backend)

---

## Application Architecture

### Backend Layering
```text
routes -> controllers -> services -> repositories -> models
```
- **Routes / Middleware:** Zod request validation, JWT authentication, and per-route rate limiters
- **Controllers:** Thin HTTP handlers (no Mongoose calls)
- **Services:** Business logic, quota/ownership checks, and R2 orchestration (`storage.service.ts`)
- **Repositories / Models:** All Mongoose queries and schema indexes

### Direct-to-R2 Upload Flow
1. **Presign (`POST /api/v1/files`):** Server validates extension, MIME type, declared size (≤ 20 MB), and user quota (≤ 100 MB), creates a `pending` file record, and returns a 5-minute presigned `PUT` URL scoped to `users/<userId>/<uuid>.<ext>`.
2. **Upload (`PUT <presigned-url>`):** Browser uploads file bytes directly to Cloudflare R2 using a plain Axios instance (no `Authorization` header) with upload progress events.
3. **Verify (`POST /api/v1/files/:fileId/complete`):** Server runs `HeadObject` on R2, verifies actual size/MIME, reads the first 4 KB to check magic bytes, atomically increments `storageUsedBytes` within the 100 MB quota, and marks the file `ready`.

### Share Link Flow
1. Owner creates a link (`POST /api/v1/files/:fileId/share-links`) with an expiry duration; server generates a 24-byte random hex token.
2. Recipient opens `<FRONTEND_URL>/s/<token>`, which fetches metadata (`GET /api/v1/public/shared/:token`) and an optional 60-second inline preview URL.
3. Clicking Download calls `POST /api/v1/public/shared/:token/download-url`, increments `downloadCount`, and returns a 60-second presigned `attachment` URL.

---

## Key Design Decisions & Security Measures

- **Server-side verification after presigned `PUT`:** Cloudflare R2 does not support S3 presigned `POST` policies, so size, `Content-Type`, magic bytes, and atomic quota checks are enforced in `/complete` against the actual object in R2.
- **Presigned GET URLs (~60s):** The R2 bucket remains completely private with no public URL; both previews (`inline`) and downloads (`attachment`) use short-lived presigned URLs.
- **Refresh token rotation & reuse detection:** Refresh tokens are stored only as SHA-256 hashes in MongoDB with a TTL index and delivered in `httpOnly`, `SameSite` cookies scoped to `/api/v1/auth`. Reusing a revoked token revokes all active tokens for that user.
- **404 for non-owned resources:** Accessing another user's file or share link returns `404` instead of `403` to prevent resource ID probing.
- **Access-time link expiry:** Derived status (`revoked`, `expired`, `active`) is computed at request time—no background cron job needed.
- **Hardening:** `helmet()`, strict `CORS` with `credentials: true`, `express-mongo-sanitize`, Zod validation on all inputs, and rate limiting across global, auth, presign, and public routes.

---

## Setup & Installation

### Prerequisites
- Node.js 20+ and npm
- MongoDB (local instance or MongoDB Atlas)
- A private Cloudflare R2 bucket with API credentials

### 1. Configure Cloudflare R2 CORS
In your R2 bucket settings, add a CORS policy allowing direct browser uploads and previews:
```json
[
  {
    "AllowedOrigins": ["http://localhost:5173", "https://your-frontend-domain.vercel.app"],
    "AllowedMethods": ["PUT", "GET"],
    "AllowedHeaders": ["Content-Type"],
    "MaxAgeSeconds": 3600
  }
]
```

### 2. Install Dependencies
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 3. Configure Environment Variables
Copy the example files and fill in your credentials:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`:**
- `NODE_ENV` (`development` or `production`)
- `PORT` (e.g. `3001`)
- `MONGO_URI`
- `FRONTEND_URL` (e.g. `http://localhost:5173`)
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
- `ACCESS_TOKEN_EXPIRES` (`15m`), `REFRESH_TOKEN_EXPIRES_DAYS` (`7`)
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`

**`client/.env`:**
- Local dev (with Vite proxy in `client/vite.config.ts`): `VITE_API_URL=/api/v1`
- Production (Vercel): `VITE_API_URL=https://your-backend-domain/api/v1`

---

## Running the Application

Start both backend and frontend dev servers from the repository root:
```bash
npm run dev
```

Or run them individually:
```bash
npm --prefix server run dev
npm --prefix client run dev
```

Build and lint both projects:
```bash
npm run build
npm run lint
```

---

## Screenshots / Demonstration

> Add screenshots of your Dashboard, Upload Dialog, Share Link Dialog, and Public `/s/:token` page here before final submission.

---

## Known Limitations

- **Orphaned R2 objects on abandoned uploads:** Pending `File` records auto-expire via a 1-hour MongoDB TTL index, but cancelled/failed uploads before `/complete` are not automatically deleted from R2 (can be solved with an R2 lifecycle rule on `pending` prefixes or a periodic cleanup job).
- **Magic-byte coverage:** `file-type` detects common binary/image/PDF/archive formats; plain text and `.csv` have no magic bytes and rely on extension + MIME validation.
- **In-memory rate limiting:** `express-rate-limit` uses the default in-memory store, which works for a single instance; multi-instance deployments would require a Redis store.
- **Single-PUT uploads:** Designed for files up to 20 MB; larger files would need S3 multipart/resumable uploads.
- **No automated test suite or virus scanning** in this scope.

---

## AI Development Experience (Code0)

I used **Code0** as an AI pair-programming assistant throughout the project while keeping full ownership of architecture, security rules, and verification.

1. **Backend Scaffolding & R2 Presigned Upload Verification**
   - **How Code0 helped:** Generated the layered Express + TypeScript structure (`routes -> controllers -> services -> repositories -> models`), Zod validators, and the 3-step presigned upload + `/complete` verification flow (`HeadObject`, 4 KB ranged `GET` magic-byte check, and atomic quota update).
   - **Independently verified:** Verified TypeScript compilation (`tsc`), ESLint rules, and tested the auth/file endpoints with `curl` and real R2 uploads to confirm size/type mismatches and quota limits are rejected server-side.
   - **Outcome:** Clean, readable backend passing `tsc` and `eslint` with zero errors.

2. **Frontend Auth Context & Same-Origin Cookie Refresh Flow**
   - **How Code0 helped:** Built the `AuthProvider`, Axios 401 refresh-and-retry interceptor, and added a Vite `/api` dev proxy + single-flight `refreshAccessToken()` helper when cross-port cookie persistence failed in local development.
   - **Independently verified:** Tested `POST /auth/signup`, `POST /auth/login`, `POST /auth/refresh`, and `GET /users/me` end-to-end via `curl` against `http://localhost:5173/api/v1` to confirm `HttpOnly; SameSite=Lax` cookies were set and rotated properly.
   - **Outcome:** Sessions persist cleanly across page refreshes and tab reopens without storing tokens in `localStorage`.

3. **Monochromatic shadcn/ui Dashboard & Upload Dialog**
   - **How Code0 helped:** Installed and wired pure shadcn/ui blocks and components (`login-05`, `signup-05`, `attachment`, `empty`, `dialog`, `dropdown-menu`), converted the dashboard upload area into a modal triggered by a `+ Upload` button, and added a Light / Dark / System theme selector.
   - **Independently verified:** Inspected the live UI in the browser across light/dark modes, caught and fixed a `ShareDialog` URL overflow issue and a non-scrollable upload queue with many files, and ran `vite build` + `eslint`.
   - **Outcome:** Consistent black-and-white UI with responsive, scrollable dialogs and clean typography.

4. **Repository Tooling & Pre-Commit Quality Gates**
   - **How Code0 helped:** Set up root `concurrently` dev/build scripts and configured Husky with a `pre-commit` hook that runs ESLint on staged `server/` and `client/` files.
   - **Independently verified:** Ran `npm run lint`, `npm run build`, and checked `git config --get core.hooksPath` to confirm the hook is active.
   - **Outcome:** One-command local startup (`npm run dev`) and automated lint checks before every commit.
