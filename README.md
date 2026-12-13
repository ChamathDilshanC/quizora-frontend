# Quizora AI — Frontend

| Field         | Value                                                                                                           |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| Repository    | `quizora-frontend` (Git submodule `frontend/` of [`quizora-ai`](https://github.com/ChamathDilshanC/quizora-ai)) |
| Maintainer    | [@ChamathDilshanC](https://github.com/ChamathDilshanC)                                                          |
| Created       | 2026-12-09                                                                                                      |
| Last Modified | 2026-12-13                                                                                                      |
| Status        | **Implemented** — runs locally against the backend; not deployed                                                |

Web frontend for **Quizora AI**, a system that turns uploaded study documents into multiple-choice quizzes using Retrieval-Augmented Generation (RAG) and scores answers on the server.

## Implemented capabilities

| Route                      | Page           | What it does                                                                                                                               |
| -------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                        | Landing        | Product overview and sign-in.                                                                                                              |
| `/auth/callback`           | Sign-in return | Completes the OpenID Connect authorization code flow (PKCE) and returns to the page that asked for sign-in.                                |
| `/dashboard`               | Dashboard      | Counts, the latest documents and recent results.                                                                                           |
| `/documents`               | Documents      | Paginated list with status `UPLOADED`, `PROCESSING`, `READY` or `FAILED`; refreshes while processing.                                      |
| `/documents/new`           | Upload         | Checks type and size, requests a presigned URL, uploads straight to S3 with progress and cancel, then registers the document.              |
| `/documents/[id]`          | Document       | Live processing progress, retry for failed processing, and the document's quizzes.                                                         |
| `/documents/[id]/quiz/new` | Generate quiz  | Question count (5/10/15/20), difficulty and optional topic; explains the daily limit when it is reached.                                   |
| `/quizzes`                 | Quizzes        | Every quiz with its status; start, retry or follow progress.                                                                               |
| `/quizzes/[id]`            | Quiz (focus)   | Generation progress, then the player: questions and options only, keyboard shortcuts, answers kept in the tab, confirmation before submit. |
| `/attempts/[id]`           | Results        | Server-computed score, correct answers, explanations and the source passage for each question.                                             |
| `/history`                 | History        | All submitted attempts with scores.                                                                                                        |

Every page has loading, empty, error and success states. Alerts and toasts use [goey-toast](https://goey-toast.vercel.app/).

## Technology stack

| Concern            | Choice                                                                                                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework          | Next.js 16.5 (App Router, Turbopack, Cache Components), React 19.3, TypeScript (strict)                                                                                 |
| Styling            | Tailwind CSS 4 with the semantic tokens in `src/app/globals.css`                                                                                                        |
| Components         | [TailGrids](https://tailgrids.com/docs/get-started/quick-start) (`src/components/tailgrids/`, added by the TailGrids CLI) on React Aria and Base UI; `@tailgrids/icons` |
| Toasts             | `goey-toast` (with `framer-motion`)                                                                                                                                     |
| Sign-in            | `oidc-client-ts` — Amazon Cognito, or the backend's local mock OAuth server                                                                                             |
| Server state       | `@tanstack/react-query` (polling while documents or quizzes are being processed)                                                                                        |
| Tests and tooling  | Vitest, Testing Library, jsdom, ESLint (`eslint-config-next`), Prettier                                                                                                 |
| Hosting (Proposed) | Vercel                                                                                                                                                                  |

## Architecture rules

- The frontend talks **only** to the Quizora backend REST API (`/api/v1`) through the typed client in `src/lib/api/`, plus the presigned S3 upload URL the backend issues.
- The access token is sent as `Authorization: Bearer …`. Tokens are kept in `sessionStorage` (one tab), never in cookies; an expired token is refreshed once with the refresh token.
- Only `NEXT_PUBLIC_*` variables reach the browser. No secrets in this repository.
- The quiz page never receives correct answers or explanations before submission; scoring happens on the server. Submissions carry an `Idempotency-Key`, so retrying after a network error cannot create a second attempt.
- Signed-in pages render in the browser only (`use(browser())` in `AuthGate`) and opt out of Next.js instant-navigation validation with `export const instant = false`.
- API errors are RFC 9457 Problem Details; the UI shows a plain message and, where available, the `traceId` as a reference. `429` responses show when the limit resets.

Full design: [Architecture](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/ARCHITECTURE.md) · [Design System](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/DESIGN_SYSTEM.md) · [PRD](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/PRD.md)

## Structure

```text
quizora-frontend/
├── src/
│   ├── app/
│   │   ├── (app)/            # Signed-in pages with header and sidebar
│   │   ├── (focus)/          # Signed-in quiz player without navigation chrome
│   │   ├── auth/callback/    # OIDC redirect target
│   │   ├── layout.tsx        # Fonts, metadata, providers
│   │   └── page.tsx          # Landing page
│   ├── components/
│   │   ├── tailgrids/        # Generated by the TailGrids CLI — not edited by hand
│   │   ├── auth/ documents/ feedback/ landing/ layout/ providers/ quiz/ results/ status/
│   │   └── components.test.tsx
│   ├── lib/
│   │   ├── api/              # Fetch client, endpoints, DTO types
│   │   ├── auth/             # OIDC user manager and AuthProvider
│   │   └── config.ts format.ts notify.ts queries.ts quiz-draft.ts upload.ts
│   └── utils/cn.ts           # Class name helper used by TailGrids
├── tailgrids.config.json
└── vitest.config.mts
```

## Prerequisites

- Node.js 24 or newer (`engines.node` in `package.json`), npm.
- For a full local run: the backend and its Docker Compose stack (Postgres, Redis, SQS, S3 mock, mock OAuth server). See the [backend README](https://github.com/ChamathDilshanC/quizora-backend#readme).

## Setup and commands

```bash
npm ci
cp .env.example .env.local   # defaults point at the local backend stack
npm run dev                  # http://localhost:3000
```

| Command                | Purpose                                                        |
| ---------------------- | -------------------------------------------------------------- |
| `npm run dev`          | Development server                                             |
| `npm run build`        | Production build                                               |
| `npm start`            | Serve the production build                                     |
| `npm run lint`         | ESLint                                                         |
| `npm run typecheck`    | Route types (`next typegen`), then TypeScript (`tsc --noEmit`) |
| `npm test`             | Unit and component tests (Vitest)                              |
| `npm run format`       | Format with Prettier                                           |
| `npm run format:check` | Check formatting                                               |
| `npm run check`        | Lint, type check, format check and tests                       |

The local backend allows the origin `http://localhost:3000` (CORS), so run the frontend on port 3000. Locally, sign in with any user name on the mock OAuth page.

CI (`.github/workflows/ci.yml`) runs `npm ci`, lint, type check, format check, tests and a production build on every pull request and on `main`, plus a gitleaks secret scan.

To add another TailGrids component: `npx @tailgrids/cli@latest add <component>`.

## Environment configuration

Copy `.env.example` to `.env.local`. All values are public and end up in the browser bundle.

| Variable                           | Required | Description                                                                                                    |
| ---------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL`         | Yes      | Backend origin without `/api/v1`, e.g. `http://localhost:8081`.                                                |
| `NEXT_PUBLIC_AUTH_ISSUER`          | Yes      | OIDC issuer. Local: `http://localhost:8090/default`. AWS: `https://cognito-idp.<region>.amazonaws.com/<pool>`. |
| `NEXT_PUBLIC_AUTH_CLIENT_ID`       | Yes      | Public app client ID. Local: `quizora-local`.                                                                  |
| `NEXT_PUBLIC_AUTH_SCOPE`           | No       | Defaults to `openid email profile`.                                                                            |
| `NEXT_PUBLIC_AUTH_LOGOUT_ENDPOINT` | No       | Cognito only: `https://<hosted-domain>/logout` (Cognito's discovery document has no sign-out endpoint).        |

With Cognito, register `<site origin>/auth/callback` as a callback URL and the bare `<site origin>` (no trailing slash) as a sign-out URL — the infra variables `auth_callback_urls` and `auth_logout_urls`.

## Contributing

Follow [AGENTS.md](AGENTS.md) and the parent repository's [CONTRIBUTING.md](https://github.com/ChamathDilshanC/quizora-ai/blob/main/CONTRIBUTING.md).

## License

No license has been chosen yet.
