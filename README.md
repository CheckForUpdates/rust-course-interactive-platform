# Rust Lesson Interactive Platform

Hands-on Rust curriculum with AI-assisted feedback. The project pairs a Vite/React front end with a Node/Express back end that proxies requests to an LLM and optionally runs local `rustc` checks for fast syntax validation.

## Directory Layout

- `frontend/` – React interface with Monaco editor, lesson navigation, and progress tracking.
- `backend/` – Express API providing `/api/submit` and `/api/help` endpoints plus a `/api/health` diagnostic route.
- `content/` (served from `frontend/public/content/`) – JSON-driven lessons, practice exercises, and projects.
- `docs/` – Architecture notes and design rationale.

## Getting Started

1. Install dependencies:
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```
2. Configure the backend:
   - Copy `backend/.env.example` to `backend/.env`.
   - Populate `LLM_API_KEY` and related vars. Without a key, stubbed feedback is returned.
3. Run the services:
   ```bash
   cd backend && npm run dev
   cd ../frontend && npm run dev
   ```
   The frontend expects the API at `http://localhost:4000/api`. Override with `VITE_API_BASE` in `frontend/.env`.
4. Open the UI at the Vite dev server URL (default `http://localhost:5173`).

## Workflow

1. Pick a topic from the sidebar (Lessons, Practice, Projects).
2. Read the quick concept, review the example, then code in the Monaco editor.
3. Use **Submit** for evaluation or **I Need Help** for guided hints. The AI response appears alongside compiler feedback.
4. Mark exercises complete to update the progress dashboard (stored in `localStorage`).

## Extending the Curriculum

- Add new lessons by editing `frontend/public/content/catalog.json`. Each entry includes prompt text, starter code, objectives, and AI coaching tips.
- Expand AI behavior by adjusting `backend/src/server.js` prompts or success criteria.
- Persist progress server-side by implementing the placeholder capabilities noted in `docs/ARCHITECTURE.md`.

## Production Notes

- Build the frontend with `npm run build` (emits to `frontend/dist`).
- Deploy the backend separately or serve the static frontend via a reverse proxy. Ensure environment secrets stay server-side.
- Harden AI calls (timeouts, retries, rate limits) before exposing publicly.

For deeper architectural context, see `docs/ARCHITECTURE.md`.
