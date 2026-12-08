# Quizora AI — Frontend

| Field | Value |
|---|---|
| Repository | `quizora-frontend` (Git submodule `frontend/` of [`quizora-ai`](https://github.com/ChamathDilshanC/quizora-ai)) |
| Maintainer | [@ChamathDilshanC](https://github.com/ChamathDilshanC) |
| Created | 2026-12-09 |
| Last Modified | 2026-12-09 |
| Status | **Not scaffolded** — documentation and governance only |

Web frontend for **Quizora AI**, a system that turns uploaded study documents into multiple-choice quizzes using Retrieval-Augmented Generation (RAG) and scores answers on the server.

## Implemented capabilities

None yet. This repository currently contains documentation and agent instructions only.

## Planned capabilities (Proposed)

| Page | Purpose |
|---|---|
| Sign-in | Authenticate through the chosen identity provider (Open Question: Auth.js, Clerk, or Cognito). |
| Upload | Request a presigned URL from the backend, upload the file directly to S3, confirm the upload, show ingest progress. |
| Documents | List the user's documents with status `UPLOADED`, `PROCESSING`, `READY`, or `FAILED`. |
| Generate quiz | Pick document, question count, difficulty, and optional topic. |
| Quiz | Show questions and options only; collect answers. |
| Results | Score, correct answers, explanations, and source passages. |
| History | Previous attempts and scores. |

## Technology stack (Proposed)

- Next.js (App Router) with TypeScript
- Tailwind CSS and shadcn/ui
- Hosting: Vercel (auto-deploy from GitHub)

## Architecture rules

- The frontend talks **only** to the Quizora backend REST API (`/api/v1`). It never calls the database, S3 (except the presigned upload URL), SQS, Redis, or any LLM directly.
- The JWT from the identity provider is attached to every API request.
- Only `NEXT_PUBLIC_*` variables may reach the browser. No secrets in this repository.
- The quiz page never receives correct answers before submission; scoring happens on the server.

Full design: [Architecture](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/ARCHITECTURE.md) · [Design System](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/DESIGN_SYSTEM.md) · [PRD](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/PRD.md)

## Planned structure

```text
quizora-frontend/
├── src/
│   ├── app/          # App Router routes: upload, documents, quiz, results, history
│   ├── components/   # Reusable UI components (shadcn/ui based)
│   └── lib/          # Typed API client, auth helpers, DTO types
├── public/
└── tests/            # Unit (Vitest + Testing Library) and E2E (Playwright)
```

## Prerequisites

- Node.js LTS (exact version to be pinned when the project is scaffolded)
- A package manager (Open Question: npm or pnpm)

## Setup, development, test, and build commands

Not available yet. They will be documented here when the Next.js project is scaffolded. Do not rely on commands that are not listed in this README.

## Environment configuration (Proposed)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Backend base URL, for example `http://localhost:8080` |
| `AUTH_*` | Identity provider settings (depend on the chosen provider) |

An `.env.example` with safe placeholders will be added together with the scaffold.

## Contributing

Follow [AGENTS.md](AGENTS.md) and the parent repository's [CONTRIBUTING.md](https://github.com/ChamathDilshanC/quizora-ai/blob/main/CONTRIBUTING.md).

## License

No license has been chosen yet.
