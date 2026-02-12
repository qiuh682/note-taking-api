# Contributing Guide

## Prerequisites

- Node.js 18+
- npm 9+

## Environment Setup

```bash
# Clone and install backend
git clone <repo-url>
cd note-taking-api
npm install

# Install frontend
cd frontend
npm install
npx playwright install chromium   # For E2E tests
```

No `.env` file needed — the app uses in-memory storage with no external dependencies.

## Available Scripts

### Backend (root)

| Script | Command | Description |
|--------|---------|-------------|
| `npm start` | `node src/server.js` | Start API server on port 3001 |
| `npm test` | `jest --verbose` | Run 24 backend tests |

### Frontend (frontend/)

| Script | Command | Description |
|--------|---------|-------------|
| `npm run dev` | `vite` | Start dev server on port 5173 |
| `npm run build` | `vite build` | Production build to `dist/` |
| `npm run lint` | `eslint .` | Lint frontend code |
| `npm run preview` | `vite preview` | Preview production build |

### E2E Tests (frontend/)

| Command | Description |
|---------|-------------|
| `npx playwright test` | Run all 17 E2E tests (headless) |
| `npx playwright test --headed` | Run with visible browser |
| `npx playwright test -g "create"` | Run tests matching pattern |
| `npx playwright show-report` | Open HTML test report |

## Development Workflow

### 1. Start Both Servers

```bash
# Terminal 1: Backend
npm start

# Terminal 2: Frontend
cd frontend && npm run dev
```

Open http://localhost:5173 in your browser.

### 2. Make Changes

- **Backend**: Edit files in `src/`. Restart server to pick up changes.
- **Frontend**: Edit files in `frontend/src/`. Vite hot-reloads automatically.

### 3. Run Tests

```bash
# Backend tests (from root)
npm test

# E2E tests (from frontend/, requires both servers running)
cd frontend
npx playwright test
```

### 4. Commit

Follow conventional commit format:

```
feat: add tag autocomplete to note form
fix: folder deletion not removing notes
refactor: extract search logic to noteService
test: add E2E tests for folder filtering
```

## Code Conventions

- **Immutability**: Never mutate objects. Use spread operators for updates.
- **Validation**: Zod schemas with `safeParse()`, never `parse()`.
- **Error handling**: Throw `ApiError`/`NotFoundError`, caught by `errorHandler`.
- **API responses**: Always `{ success: boolean, data?: T, error?: string }`.
- **Frontend files**: Use `.jsx` extension for files containing JSX.
- **No console.log**: Use structured errors instead.

## Testing Procedures

### Backend Unit/Integration Tests

Tests use `supertest` to test Express routes without starting the server. Each test file creates a fresh app instance.

```bash
npm test                          # All tests
npx jest --verbose folders        # Only folder tests
npx jest --verbose notes          # Only note tests
npx jest --coverage               # With coverage report
```

### E2E Tests

Playwright tests run against live servers. They reset data via API in `beforeEach` for isolation.

The test file covers 7 journeys:
1. Page load and display
2. Create folder
3. Folder filtering
4. Search functionality
5. Create note
6. Edit note
7. Delete note

## Project Dependencies

### Backend

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^4.18.2 | HTTP framework |
| cors | ^2.8.6 | Cross-origin requests |
| zod | ^4.3.6 | Input validation |
| jest | ^29.7.0 | Test runner (dev) |
| supertest | ^6.3.3 | HTTP test assertions (dev) |

### Frontend

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^19.2.0 | UI library |
| react-dom | ^19.2.0 | DOM rendering |
| vite | ^7.3.1 | Build tool (dev) |
| @playwright/test | ^1.58.2 | E2E testing (dev) |
