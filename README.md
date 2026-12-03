# CareerOS — From Career Confusion to Career Clarity

Built for **PromptWars 2026**.

## Tech Stack
- **Frontend**: React 19 + Vite (`frontend/`, JavaScript `.jsx`)
- **Backend**: Java 21 + Spring Boot 3.5.x (`backend/`, Maven Wrapper `mvnw.cmd`)
- **AI**: Google Gemini API (backend-only proxy, configured via `GEMINI_API_KEY`)
- **Persistence**: Browser `localStorage` (`careeros_state_v1`)

## Running Locally

### 1. Start the Spring Boot Backend (port `8080`)
From `backend/`:
```powershell
.\mvnw.cmd spring-boot:run
```
Optional — enable live Gemini AI later by setting `GEMINI_API_KEY` before starting the backend:
```powershell
$env:GEMINI_API_KEY="your-api-key-here"
.\mvnw.cmd spring-boot:run
```

### 2. Start the React + Vite Frontend (port `5173`)
From `frontend/` (use `npm.cmd` in PowerShell if `.ps1` scripts are restricted):
```powershell
npm.cmd run dev
```

Vite proxies `/api/*` requests automatically to `http://localhost:8080`.

## Docker / Cloud Run
```bash
docker build -t careeros .
docker run -p 8080:8080 -e GEMINI_API_KEY=your-key careeros   # http://localhost:8080
```
The image builds the frontend and serves it from Spring Boot, so UI and API share one origin. See `DEPLOY.md`.

## Quality
- Backend: JUnit/MockMvc tests (`mvn verify`), validated DTOs, global exception handler, API key kept server-side.
- CI: GitHub Actions runs frontend lint + build and backend tests on every push.

## Modules
Dashboard, Career Discovery (Gemini + curated fallback), Skill Gap Analyzer, 30-Day Roadmap (saved progress), Project Ideas, AI Career Agent (`POST /api/ai/agent`, Gemini + curated fallback), Professional Identity (validated profile + portfolio), and Opportunity Matcher (links to real portals, not job listings).
