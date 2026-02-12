# Architecture Codemap

> Generated: 2026-02-12 | Source files: 14 | Test files: 3

## System Overview

```
┌─────────────────────────────────────────────────────┐
│                     Browser                          │
│                  localhost:5173                       │
└──────────────┬──────────────────────────────────────┘
               │  CORS (direct HTTP)
┌──────────────▼──────────────────────────────────────┐
│              Express API (port 3001)                 │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐ │
│  │ cors()   │→ │ json()   │→ │  Routes (app.js)  │ │
│  └──────────┘  └──────────┘  └────────┬──────────┘ │
│                                        │             │
│  ┌────────────────┐  ┌────────────────▼──────────┐ │
│  │  Middleware     │  │    Service Layer          │ │
│  │  validate()    │  │    (noteService.js)       │ │
│  │  parseId()     │  └────────┬──────────────────┘ │
│  │  errorHandler()│           │                     │
│  └────────────────┘  ┌───────▼──────────────────┐  │
│                      │    Repositories           │  │
│                      │  folderRepository.js      │  │
│                      │  noteRepository.js        │  │
│                      └───────┬──────────────────┘  │
│                              │                      │
│                      ┌───────▼──────────────────┐  │
│                      │  In-Memory Storage        │  │
│                      │  (module-scoped arrays)   │  │
│                      └──────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

## Layer Responsibilities

| Layer | Files | Purpose |
|-------|-------|---------|
| Entry | server.js | Start HTTP server on PORT |
| Routes | app.js | Wire endpoints to service methods |
| Middleware | middleware.js | Validation, ID parsing, error handling |
| Validation | validators.js | Zod schemas for input |
| Errors | errors.js | Custom error classes |
| Service | noteService.js | Business logic, cross-repo coordination |
| Repository | folderRepository.js, noteRepository.js | Data access (CRUD + search) |
| Frontend | frontend/src/*.jsx | React UI components |
| API Client | frontend/src/api.js | HTTP client for backend |
| E2E Tests | frontend/tests/e2e/*.spec.js | Playwright browser tests |

## Dependency Flow

```
server.js
  └→ app.js
       ├→ cors (npm)
       ├→ express (npm)
       ├→ folderRepository.js  (no deps)
       ├→ noteRepository.js    (no deps)
       ├→ noteService.js
       │    └→ errors.js
       ├→ validators.js
       │    └→ zod (npm)
       └→ middleware.js
            ├→ errors.js
            └→ validators.js (lazy require for idParamSchema)
```

## Data Flow: Create Note

```
Browser → POST /api/notes { title, content, folderId, tags }
  → cors() middleware
  → express.json() parser
  → validate(createNoteSchema) → Zod safeParse
  → app.js route handler
  → service.createNote(validated)
    → folderRepo.findById(folderId)  [if folderId present]
    → noteRepo.create(data)
  → res.json({ success: true, data: note })
  → Browser receives JSON
```

## Communication Patterns

| From | To | Protocol |
|------|----|----------|
| Browser | Vite Dev Server | HTTP (5173) |
| Browser | Express API | HTTP CORS (3001) |
| Tests (Jest) | Express App | supertest (in-process) |
| Tests (Playwright) | Vite + Express | HTTP (5173 + 3001) |
