# PrepRoute — Test Management Application

Interview assignment frontend for creating, managing, and publishing MCQ tests.

## Tech Stack

- **React 19 + TypeScript**
- **Vite**
- **React Router** for navigation
- **Axios** for API calls (JWT attached via interceptor)
- **React Hook Form + Zod** for form validation
- **Context API** for auth + test-creation flow state
- **Lucide React** for icons
- Custom responsive CSS design system (Figma-aligned)

## Features

1. **Login** — validated credentials, JWT stored in `localStorage`, protected routes
2. **Dashboard / Test List** — table + mobile cards, search, status filter, view/edit/delete
3. **Create / Edit Test** — test type tabs, cascading subject → topics → sub-topics, marking scheme, draft save
4. **Add Questions** — MCQ editor, correct-option radios, question sidebar progress, bulk save
5. **Preview & Publish** — full overview, publish now / schedule, live-until options

## Folder Structure

```text
src/
  api/                 # Axios client + endpoint modules (auth, catalog, tests, questions)
  components/
    ui/                # Reusable primitives (Button, Input, Select, MultiSelect, Modal...)
    layout/            # App shell (Sidebar, Topbar, Logo, AppLayout)
    test/              # Domain components (TestSummaryCard, QuestionNav)
  context/             # AuthContext, TestFlowContext
  pages/               # One folder per screen
  routes/              # AppRouter + route guards
  types/               # Shared TypeScript types
  utils/               # constants, helpers, storage, validators
  styles/global.css    # Design tokens + responsive layout
```

Reusable components are defined once and composed across pages — no duplicated form/UI logic.

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install

```bash
npm install
```

### Environment

Copy `.env.example` to `.env` (already set for local proxy):

```env
VITE_API_BASE_URL=/api
VITE_API_PROXY_TARGET=https://admin-moderator-backend-staging.up.railway.app
```

Local requests go to `/api/*` on the Vite server, which proxies to Railway. This avoids browser CORS / CORP blocks on `localhost`.

For Vercel deploy, `vercel.json` rewrites `/api/*` to the same backend.

### Run locally

```bash
npm run dev
```

### Production build

```bash
npm run build
npm run preview
```

## Test Credentials

| Field | Value |
| --- | --- |
| User ID | `vedant-admin` |
| Password | `vedant123` |

## API Base URL

`https://admin-moderator-backend-staging.up.railway.app/api`

All endpoints except login require:

```http
Authorization: Bearer <token>
```

### Endpoints used

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/login` | Login |
| GET | `/subjects` | Subjects dropdown |
| GET | `/topics/subject/:subjectId` | Topics by subject |
| POST | `/sub-topics/multi-topics` | Sub-topics for selected topics |
| GET | `/tests` | Dashboard list |
| POST | `/tests` | Create test |
| PUT | `/tests/:id` | Update / publish / attach questions |
| GET | `/tests/:id` | Test details |
| DELETE | `/tests/:id` | Delete test |
| POST | `/questions/bulk` | Bulk create questions |
| POST | `/questions/fetchBulk` | Fetch questions by IDs |

## Application Flow

```text
Login → Dashboard → Create/Edit Test → Add Questions → Preview & Publish → Dashboard
```

1. Authenticate and store JWT
2. Browse/search tests
3. Create test details (or edit existing)
4. Add at least one MCQ and save via bulk API
5. Preview, then publish now or schedule

## Technical Decisions

- **Context over Redux/Zustand** — enough for auth + multi-step create flow without extra deps
- **Axios interceptors** — central JWT injection + 401 logout redirect
- **Zod + RHF** — typed validation reused across forms
- **Shared UI kit** — one Button/Input/Select/MultiSelect implementation for consistency
- **CSS design system** — Figma-like blue primary (`#4F6CF6`), fully responsive breakpoints
- **API response normalization** — supports both `success: true` and `status: "success"` payloads

## Responsive Design

- Desktop: sidebar + optional question aside + content
- Tablet/mobile: collapsible sidebar drawer, stacked forms, card layout for test list
- Login becomes single column on small screens

## Evaluation Mapping

| Criteria | How this project addresses it |
| --- | --- |
| Code quality & structure (30%) | Clear layered folders, typed modules, reusable components |
| Functionality & API (40%) | Full CRUD-style flow with documented endpoints |
| UI/UX vs Figma (20%) | Login split layout, test form, question editor, publish screen |
| Best practices & docs (10%) | README, env config, validators, error handling |

## Deploy Notes

Recommended hosts: **Vercel**, **Netlify**, or **Cloudflare Pages**.

Build command: `npm run build`  
Output directory: `dist`

After deploy, put the live URL + GitHub repo + walkthrough video into the Google Form.

## Submission Checklist

- [ ] GitHub repository pushed
- [ ] App deployed and reachable
- [ ] Walkthrough video recorded
- [ ] Google Form submitted before **30 July 2026, 11:59 PM**

## Author Notes

Built for the PrepRoute frontend interview assignment with focus on clean architecture, reusable components, and a production-like create → questions → publish flow.
