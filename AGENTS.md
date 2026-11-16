# Repository Guidelines

## Project Structure & Module Organization

`PROJECT_BRIEF.md` defines the MVP; `README.md` covers current setup. `backend/src/` contains the Fastify API, LLM integration, database access, validation, and tests; `backend/schema.sql` defines the PostgreSQL table. `frontend/src/` contains the Vue app and styles. Keep API routes, LLM integration, and database access in separate modules.

## Build, Test, and Development Commands

Run `docker compose up -d db` at the root for PostgreSQL. In `backend/`, copy `.env.example` to `.env`, run `npm ci`, then use `npm run dev` for the API, `npm run build` for TypeScript compilation, and `npm test` for checks. In `frontend/`, run `npm ci`, `npm run dev`, and `npm run build`. See `README.md` for setup and a sample API request.

## Coding Style & Naming Conventions

Use TypeScript for application code and Vue single-file components for the UI. Keep style consistent with nearby files; no formatter or linter is configured. Prefer descriptive names: `analyze` for a method, `leadAnalysisSchema` for Zod, and `App.vue` for a Vue component. Keep SQL explicit and simple; the brief favors `pg` and one schema file over an ORM.

## Testing Guidelines

The backend uses Node's test runner with Fastify request injection; no coverage threshold is set. Add focused tests for malformed LLM responses and database/API errors when those features are implemented. Name tests after the module or behavior they verify, for example `app.test.ts`. Before calling a stage complete, exercise the main flow and relevant failure cases.

## Commit & Pull Request Guidelines

Use short, imperative commit subjects that describe one logical change, such as `Add lead validation`. Pull requests should explain the user-facing change, how it was checked, and any required environment setup; include a screenshot for UI changes.

## Security & Scope

Keep LLM credentials and database passwords in environment variables, never committed files. Validate incoming requests and model output with Zod. Keep the MVP limited to lead analysis, persistence, and display; consult `PROJECT_BRIEF.md` before adding features outside that flow. Complete one significant development stage at a time and check the contributor's understanding before starting the next, as the brief requests.
