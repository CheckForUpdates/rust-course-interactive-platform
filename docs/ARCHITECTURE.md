# Rust Lesson Interactive Platform

This project delivers a web-based, AI-assisted Rust learning environment composed of a Vite/React front end and a lightweight Node.js (Express) back end.

## High-Level Overview
- **Frontend (`frontend/`)**: Vite + React + TypeScript application. Presents lessons, practice exercises, and project briefs from JSON, embeds a Monaco-based editor, and communicates with the backend for AI feedback.
- **Backend (`backend/`)**: Express server that exposes `/api/submit` and `/api/help` endpoints. Each endpoint can call an LLM API (configurable via environment variables) and optionally run local Rust compilation checks via `rustc` for quick syntax validation.
- **Content (`content/`)**: JSON files describing lessons, practice exercises, and project ideas. The frontend fetches and renders these dynamically, making it easy to extend the curriculum.
- **Progress Tracking**: Frontend stores completion state in `localStorage`. The backend exposes a placeholder `/api/progress` endpoint for future persistence upgrades.

## Data Model
Content entries follow a shared structure:
```json
{
  "id": "lesson-1",
  "title": "Variables and Data Types",
  "summary": "Variables are immutable by default in Rust.",
  "concept": "Short concept explanation...",
  "example": "fn main() { ... }",
  "tryIt": {
    "prompt": "Describe the exercise...",
    "starterCode": "fn main() { ... }",
    "objectives": ["Declare an immutable variable", "Use mut for mutable values"]
  },
  "aiContext": {
    "successCriteria": ["Outputs expected trace", "Uses mutable binding with mut"],
    "commonPitfalls": ["Forgetting mut keyword", "Shadowing vs mutation confusion"]
  }
}
```

Practice questions and projects reuse the same schema with optional `solutionOutline` fields. The frontend filters by category (Lessons, Practice, Projects) to render the navigation.

## Frontend Key Components
- `Sidebar`: Lists lessons/practice/projects and highlights progress.
- `LessonView`: Renders concept, example code, and the `ExercisePanel`.
- `ExercisePanel`: Wraps the Monaco editor, `Submit` button, and `I Need Help` button. Handles API calls and displays responses.
- `FeedbackDrawer`: Shows AI feedback including syntax notes, logic review, and hints.
- `ProgressDashboard`: Summarises completed modules and recommends next steps.

State management relies on React context hooks:
- `useContent()` for loading JSON content.
- `useProgress()` for reading/writing localStorage entries.
- `useExercise()` for current exercise state, submitted code, and AI responses.

## Backend Responsibilities
- **AI Proxy**: Receives requests from the frontend, enriches them with instructional prompts, calls the configured LLM (e.g. OpenAI via `LLM_API_URL`, `LLM_API_KEY`), and returns structured feedback.
- **Compilation Helper**: If `RUSTC_PATH` is available, writes the submission to a temp file and invokes `rustc --edition 2021 --emit metadata` to catch syntax errors quickly.
- **Progress Endpoint**: Placeholder routes for future persistent tracking (`GET/POST /api/progress`).

Configuration lives in `.env` (backend), supporting:
```
PORT=4000
LLM_API_KEY=
LLM_MODEL=gpt-4.1
LLM_API_URL=https://api.openai.com/v1/responses
RUSTC_PATH=rustc
```

## Deployment Notes
- **Development**: Run `npm install` inside both `frontend/` and `backend/`. Use `npm run dev` in the frontend (Vite) and `npm run dev` in the backend (nodemon) concurrently.
- **Production**: Build the frontend (`npm run build`) and serve the generated assets via a static host or proxy from the backend. The backend remains responsible for AI requests and optional compilation.
- **Extensibility**: Add new lessons by dropping JSON files into `content/`. The frontend auto-discovers entries on reload. Backend prompting can be tuned per lesson by editing `aiContext`.

This architecture keeps the learning content data-driven, isolates AI interactions server-side, and encourages iterative curriculum growth while providing a modern, interactive UI.
