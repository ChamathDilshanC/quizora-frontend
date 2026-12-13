# Claude Code Project Instructions — quizora-frontend

@AGENTS.md

## Operating rules

- Read and follow this repository's AGENTS.md and the canonical parent policy it links to (quizora-ai/AGENTS.md) before making changes.
- When this repository is checked out as the `frontend/` submodule of quizora-ai, the parent's `../AGENTS.md` and `../CLAUDE.md` also apply; open them directly if they were not loaded.
- Follow the source header, author/date, TSDoc and React component documentation standards for all applicable changed files.
- Follow the mandatory branching, validation, documentation, commit, pull request, safe merge and branch preservation policies.
- If imported instructions are unavailable, open AGENTS.md directly.
- If instructions conflict, investigate and report the conflict before proceeding with an affected operation.

## Project commands

```bash
npm ci                       # install
cp .env.example .env.local   # local configuration (points at the backend's docker compose stack)
npm run dev                  # http://localhost:3000
npm run check                # lint, typecheck, format check, unit tests
npm run build                # production build
npx @tailgrids/cli@latest add <component>   # add a TailGrids component
```

See README.md for the full command and environment tables.
