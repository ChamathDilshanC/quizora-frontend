# AGENTS.md — quizora-frontend

| Field            | Value                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------- |
| Scope            | This repository (`quizora-frontend`, submodule `frontend/` of `quizora-ai`)               |
| Governance       | Project Engineering Governance V3.2                                                       |
| Canonical policy | [quizora-ai/AGENTS.md](https://github.com/ChamathDilshanC/quizora-ai/blob/main/AGENTS.md) |
| Maintainer       | ChamathDilshanC                                                                           |
| Created          | 2026-12-09                                                                                |
| Last Modified    | 2026-12-13                                                                                |

This file adds frontend-specific rules to the canonical project policy in the parent repository. The parent `AGENTS.md` is the source of truth for the full engineering lifecycle. If you work in this repository on its own (not through the parent checkout), read the parent `AGENTS.md` from the link above before you start.

## 1. Repository purpose

Next.js web frontend for Quizora AI: upload documents, request quiz generation, take quizzes, view results and history. Status: **implemented** (runs locally against the backend; not deployed).

## 2. Required reading sequence

1. This `AGENTS.md` and [CLAUDE.md](CLAUDE.md).
2. Parent [AGENTS.md](https://github.com/ChamathDilshanC/quizora-ai/blob/main/AGENTS.md) (canonical rules).
3. [README.md](README.md).
4. Parent docs: [docs/README.md](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/README.md), [PRD](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/PRD.md), [ARCHITECTURE](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/ARCHITECTURE.md), [DESIGN_SYSTEM](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/DESIGN_SYSTEM.md) (mandatory for UI tasks), [CODING_STANDARDS](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/CODING_STANDARDS.md), [QUALITY_GATES](https://github.com/ChamathDilshanC/quizora-ai/blob/main/docs/QUALITY_GATES.md).

## 3. Frontend boundaries (non-negotiable)

- Call only the Quizora backend API (`/api/v1`). Never call the database, SQS, Redis, or LLM/embedding providers from the frontend.
- The only direct AWS call allowed is the file upload to a backend-issued S3 presigned URL.
- Never expect or render `correctIndex` or explanations before an attempt is submitted; never compute scores on the client.
- Only `NEXT_PUBLIC_*` values may be exposed to the browser. Never commit secrets or real `.env` files.
- All API calls go through a single typed API client in `src/lib/`; components do not call `fetch` directly.

## 4. Stack conventions

- TypeScript in strict mode; no unjustified `any`, unsafe casts, or lint/type suppressions.
- Next.js 16 App Router with Cache Components. Pages are Server Components that export metadata and render a Client Component view (`*-view.tsx`). Before using a Next.js API, read its guide in `node_modules/next/dist/docs/`.
- Signed-in pages render in the browser only (`AuthGate` calls `use(browser())`). Every page under `(app)` and `(focus)` exports `instant = false`; a new signed-in page must do the same.
- Tailwind CSS 4 with the semantic tokens in `src/app/globals.css` (documented in `docs/DESIGN_SYSTEM.md`). Light theme only.
- UI components come from **TailGrids** (`src/components/tailgrids/`). Add them with `npx @tailgrids/cli@latest add <name>`; do not edit generated files by hand, wrap or compose them instead. Icons come from `@tailgrids/icons`.
- Toasts and alerts use **goey-toast** through `src/lib/notify.ts`; do not call it directly from components.
- Server state uses TanStack Query hooks in `src/lib/queries.ts`; all HTTP goes through `src/lib/api/`.
- Every page handles loading, empty, success, and error states.
- Accessibility: keyboard navigation, visible focus, accessible contrast, reduced-motion support.
- Validate layouts on desktop, tablet, and mobile when browser tooling is available. Do not claim visual checks that were not performed.

## 5. Source documentation

- Every new substantial `.ts`/`.tsx` file starts with a header: `@file`, `@description`, `@author ChamathDilshanC`, `@created YYYY-MM-DD`, `@lastModified YYYY-MM-DD`, `@module`.
- Exported functions and hooks use TSDoc (`@param`, `@returns`, `@throws`, `@example` where useful).
- Reusable React components document purpose, props, state, side effects, and accessibility behaviour.
- Comments explain intent and constraints, never restate code. No commented-out code.

## 6. Git workflow (summary of the canonical policy)

- Never commit or push directly to `main`. One dedicated branch per task: `feat/`, `fix/`, `docs/`, `refactor/`, `perf/`, `test/`, `chore/`, `security/`, `ci/`, `build/`, `hotfix/` + kebab-case name.
- Conventional Commits: `<type>(<scope>): <imperative description>`. Stage explicit paths only (no `git add .` / `-A`).
- Author identity: `ChamathDilshanC` with the owner-verified email only. No assistant, model, or tool attribution and no `Co-authored-by` trailers.
- Push the branch, open a PR to `main` with the mandatory PR sections, merge with a merge commit when checks pass, and **never delete the local or remote branch**.
- Forbidden: force push, history rewrite, `git reset --hard`, `git clean -fd`, `git branch -D`, deleting remote branches, bypassing checks.
- After merging here, update the submodule pointer in `quizora-ai` through its own branch and PR when the parent should track the new commit.

## 7. Quality gates

Run every check that exists in this repository and report actual results: Passed, Failed, Not applicable, Not run, or Blocked. Never invent results.

```bash
npm run lint
npm run typecheck
npm run format:check
npm test
npm run build
```

`npm run check` runs the first four. CI (`.github/workflows/ci.yml`) runs all five plus a gitleaks secret scan and must pass before merging. There are no E2E tests yet.

## 8. Brand Book

Disabled by default. Do not create or change a Brand Book unless the user explicitly requests it (parent `AGENTS.md`, Brand Book section).

## 9. Definition of Done

Follow the Definition of Done and final report format in the parent `AGENTS.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
