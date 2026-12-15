# DMS Frontend: Document Management System Interface

A React + TypeScript front-end for a Document Management System. Users log in with an OTP, upload documents with categories and tags, search them with filters, preview them, and download them individually or as a ZIP.

- **Live demo (Vercel):** `<your-vercel-url>`
- **GitHub repository:** `<your-github-repo-url>`
- **Backend:** Allsoft Document Management API (`https://apis.allsoft.co/api/documentManagement/`), accessed through the Postman collection provided with the assignment

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Getting started](#getting-started)
4. [Environment variables](#environment-variables)
5. [Mock mode](#mock-mode)
6. [Available scripts](#available-scripts)
7. [Testing](#testing)
8. [Project structure](#project-structure)
9. [API integration notes](#api-integration-notes)
10. [Architecture decisions](#architecture-decisions)
11. [Deployment (Vercel)](#deployment-vercel)
12. [Known limitations](#known-limitations)

---

## Features

### Mandatory (Sections 1 to 6)

| Section | Requirement | Implementation |
|---|---|---|
| 1 | Project setup | Vite + React + TypeScript, React Router, component/service structure |
| 2.1 to 2.2 | OTP login | Two-step flow (mobile, then OTP). The token from `validateOTP` is stored and sent as the `token` header on every request |
| 2.3 | Static admin page | `/admin`: username and password form validated with Zod; users are kept in local state only (no backend endpoint exists) |
| 3 | File upload | Date picker, Personal/Professional dropdown (`major_head`), dependent Name/Department dropdown (`minor_head`), tag chips with suggestions from the tags endpoint, remarks, PDF and image-only validation |
| 4 | File search | Category dropdowns, tag filter, from/to date |
| 5.1 to 5.2 | Results and preview | Result list with a preview modal for images and PDFs, and a message for unsupported types |
| 5.3 | Downloads | Single-file download and "Download all as ZIP" |
| 6.1 | Optimistic UI | TanStack Query `onMutate` / `onError` / `onSettled`: the upload appears instantly and rolls back if the request fails |
| 6.2 | Virtualized rendering | `@tanstack/react-virtual`: only visible rows are in the DOM, so 1,000+ results stay smooth |
| 6.3 | Web Worker ZIP | ZIP generation (fetching and zipping with `fflate`) runs in a dedicated Web Worker with progress reporting |
| 6.4 | Runtime validation | Zod schemas for form data, API request payloads, and API responses |
| 6.5 | Offline fallback | Search results are cached in IndexedDB (`idb`); when offline or when the network request fails, the cached results are shown with an offline banner |

### Bonus (Section 7)

| Item | Implementation |
|---|---|
| 7.1 Natural-language search | Client-side parser (`chrono-node` plus keyword matching) that turns text like "Find HR files uploaded last week" into structured filters, and shows what it understood |
| 7.2 Auto-tagging | Mock Web Worker that suggests tag chips from the uploaded file's name and type |

### UX

- Responsive layout (mobile, tablet, desktop) built with Bootstrap and a custom theme
- Protected routes with redirect-back-after-login
- Loading skeletons, empty states, drag-and-drop upload, error boundary

---

## Tech stack

| Area | Library |
|---|---|
| Framework | React 18+ with TypeScript (Vite) |
| Routing | React Router |
| Server state and optimistic updates | TanStack Query |
| Client state | Zustand (auth, persisted) |
| Forms and validation | React Hook Form, Zod |
| Virtualization | @tanstack/react-virtual |
| ZIP | fflate inside a native Web Worker |
| Offline cache | IndexedDB via `idb` |
| HTTP | axios |
| UI | Bootstrap 5, Bootstrap Icons |
| NL date parsing | chrono-node |
| Tests | Vitest, Testing Library |

---

## Getting started

**Prerequisites:** Node.js 18+ and npm.

```bash
git clone <your-github-repo-url>
cd dms-frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

### Logging in

1. Enter your registered mobile number.
2. Enter the OTP you receive.

The backend only sends OTPs to numbers that are registered with Allsoft. If you see "This Mobile Number is not yet Registered.", contact the Allsoft team to register the number, or use [mock mode](#mock-mode) to explore the UI.

---

## Environment variables

Create a `.env.local` file in the project root (it is git-ignored). All variables are optional.

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_BASE` | API base path | `/api/documentManagement` (proxied) |
| `VITE_FILE_BASE` | Base URL used to resolve relative file URLs returned by the API | current origin |
| `VITE_MOCK` | Set to `true` to run with mock data and skip login | off |

Restart the dev server after changing environment variables.

---

## Mock mode

The login requires a registered phone number and a live backend. To develop or demo without them:

```
# .env.local
VITE_MOCK=true
```

In mock mode:

- The login guard is bypassed and OTP calls return immediately
- Search returns 5,000 generated documents (useful for checking the virtualized list)
- Tag suggestions come from a fixed list
- Uploads randomly fail about 30% of the time so the optimistic rollback can be observed

**Never enable `VITE_MOCK` in the production deployment.**

---

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server with the API proxy |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run unit tests once |
| `npm run lint` | Run ESLint |

---

## Testing

```bash
npm test
```

Tests are written with Vitest and cover:

- The natural-language query parser (category, department, date phrases, tags)
- The upload form schema (rejects disallowed file types and missing fields)

To add tests, place `*.test.ts(x)` files next to the code they cover.

---

## Project structure

```
src/
  components/   Navbar, UploadForm, SearchForm, NLSearchBar, TagInput, FileDrop,
                ResultsList, PreviewModal, OfflineBanner, ErrorBoundary
  pages/        LoginPage, UploadPage, SearchPage, AdminPage
  services/     api.ts (axios instance), documents.ts (endpoints), cache.ts (IndexedDB)
  hooks/        useDocuments (queries and optimistic mutations), useZip, useAutoTags,
                useDebounce, useOnline
  workers/      zip.worker.ts, ocr.worker.ts (mock)
  schemas/      Zod schemas for forms, requests, and responses
  store/        auth.ts (Zustand)
  utils/        constants, dates, files, nlSearch, errors, mock
```

---

## API integration notes

Every authenticated request sends the header `token: <token from validateOTP>`.

| Endpoint | Used for |
|---|---|
| `generateOTP` | Send an OTP to the mobile number |
| `validateOTP` | Verify the OTP and receive the token |
| `saveDocumentEntry` | Upload a file (`multipart/form-data`: `file` plus a JSON string `data`) |
| `searchDocumentEntry` | Search with category, tags, dates, and paging |
| `documentTags` | Fetch existing tags for suggestions |

Details that matter:

- **Dates:** `document_date` on upload is `DD-MM-YYYY`. Search `from_date` and `to_date` are sent as `YYYY-MM-DDTHH:mm:ss` (start of day and end of day). The UI only handles dates; the time part is added once, in the service layer.
- **Response envelope:** the API answers with `{ status, data }`, and failures can arrive as HTTP 200 with `status: false`. The service layer checks `status` explicitly and surfaces the server's message.
- **CORS:** API calls go through a proxy (`/api`) in both the Vite dev server and Vercel, so the browser never makes a cross-origin API request.

---

## Architecture decisions

- **TanStack Query for server state.** Caching, deduplication, and the `onMutate` / `onError` / `onSettled` lifecycle make optimistic updates with automatic rollback straightforward. The cache is snapshotted before the optimistic change and restored on failure.
- **Zod at the boundaries.** Form input, outgoing payloads, and incoming responses are validated at runtime. Invalid response rows are skipped and logged instead of breaking the whole list.
- **Virtualization with dynamic measurement.** Rows are measured as rendered, so the list stays correct when rows have different heights on small screens.
- **ZIP in a Web Worker.** The worker fetches the files (5 at a time), builds the archive with `fflate`, and transfers the buffer back without copying. The UI shows progress and reports files that could not be added. Compression is disabled because PDFs and images are already compressed.
- **Offline cache keyed by filters.** Each successful search is stored in IndexedDB under its filter combination. On a network failure the matching cached result is returned and flagged, so the UI can show when it was saved.
- **Single place for date formatting.** Components and state use `YYYY-MM-DD`; conversion to the API formats happens only in the service layer.

---

## Deployment (Vercel)

```bash
npm install -g vercel
vercel login
vercel            # preview deployment
vercel --prod     # production deployment
```

`vercel.json` in the project root proxies API calls and keeps client-side routes working on refresh:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://apis.allsoft.co/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Do not set `VITE_MOCK` in the Vercel project settings. If the file host needs a proxy for ZIP downloads, add a matching `/files/(.*)` rewrite and set `VITE_FILE_BASE=/files`.

---

## Known limitations

- **No delete or tag-update endpoint** exists in the provided Postman collection. The optimistic update pattern is implemented for upload against the real API; delete uses the same pattern but needs a backend endpoint (or the mock) to demonstrate.
- **The admin user-creation page is static**: it validates input and lists users locally, as the assignment describes.
- **ZIP downloads depend on the file host.** The browser can only read file bytes if the host allows it (CORS) or the files are proxied through the app's own origin. Files that cannot be fetched are reported in the UI rather than silently skipped.
- **OCR/auto-tagging is a mock worker.** It suggests tags from the filename and file type. Tesseract.js could replace it for real OCR.
- **Login requires a registered mobile number**, which is controlled by the backend.

---

## Author

`Toshika Wange`: `toshikawange92@gmail.com`