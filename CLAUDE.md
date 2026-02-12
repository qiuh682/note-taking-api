# CLAUDE.md — Note-Taking API

## Overview
Full-stack note-taking app: Express REST API + React frontend. Folders, tags, and full-text search.

## Architecture
- **Thin routes**: app.js routes only call service methods
- **Zod validation**: Always use `safeParse()`, never `parse()`
- **Immutability**: Repositories use spread operators, never mutate
- **Centralized errors**: Throw `NotFoundError`/`ApiError`, `errorHandler` catches them
- **CORS**: Frontend calls backend directly (http://localhost:3001/api), no proxy

## Backend File Map
```
src/
  app.js              → Express routes (thin controllers)
  server.js           → Server startup (port 3001)
  errors.js           → ApiError, NotFoundError, ValidationError
  validators.js       → Zod schemas for folders and notes
  folderRepository.js → In-memory folder data access
  noteRepository.js   → In-memory note data access (with search/filter)
  noteService.js      → Business logic for folders + notes
  middleware.js        → validate(), parseId(), errorHandler()
__tests__/
  folders.test.js     → Folder CRUD tests (7 tests)
  notes.test.js       → Note CRUD + search/filter tests (17 tests)
```

## Frontend File Map
```
frontend/src/
  App.jsx             → Main component: state, handlers, layout
  FolderSidebar.jsx   → Left sidebar: folder list + create folder
  NoteList.jsx        → Note cards: title, preview, tags, delete
  NoteForm.jsx        → Create/edit form: title, content, folder, tags
  api.js              → API client: foldersApi + notesApi
  index.css           → All styles (sidebar, cards, forms, tags)
frontend/tests/e2e/
  note-app.spec.js    → 17 Playwright E2E tests (7 journeys)
```

## Frontend Component Tree
```
App
├── FolderSidebar (folders, activeFolder, onSelect, onCreate)
├── NoteList (notes, selectedId, onSelect, onDelete)
└── NoteForm (note, folders, onSave, onCancel)
```

## API Endpoints
- Folders: GET/POST /api/folders, GET/PUT/DELETE /api/folders/:id
- Notes: GET/POST /api/notes, GET/PUT/DELETE /api/notes/:id
- Search: GET /api/notes?q=keyword&folder=1&tag=work

## Conventions
- API responses: `{ success: boolean, data?: T, error?: string }`
- Note tags: array of strings, max 10 tags, max 50 chars each
- Search: case-insensitive partial match on title + content
- No console.log in committed code
- Frontend uses .jsx extension for files with JSX
- Frontend calls API via direct CORS, not proxy

## Commands
```bash
# Backend
npm start              # Port 3001
npm test               # Jest (24 tests)

# Frontend
cd frontend
npm run dev            # Vite dev server (port 5173)
npm run build          # Production build
npx playwright test    # E2E tests (17 tests)
npx playwright test --headed  # Watch tests run in browser
```
