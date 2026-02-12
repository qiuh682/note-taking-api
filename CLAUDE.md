# CLAUDE.md — Note-Taking API

## Overview
Markdown note-taking REST API with folders, tags, and full-text search.

## Architecture
- **Thin routes**: app.js routes only call service methods
- **Zod validation**: Always use `safeParse()`, never `parse()`
- **Immutability**: Repositories use spread operators, never mutate
- **Centralized errors**: Throw `NotFoundError`/`ApiError`, `errorHandler` catches them

## File Map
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

## API Endpoints
- Folders: GET/POST /api/folders, GET/PUT/DELETE /api/folders/:id
- Notes: GET/POST /api/notes, GET/PUT/DELETE /api/notes/:id
- Search: GET /api/notes?q=keyword&folder=1&tag=work

## Conventions
- API responses: `{ success: boolean, data?: T, error?: string }`
- Note tags: array of strings, max 10 tags, max 50 chars each
- Search: case-insensitive partial match on title + content
- No console.log in committed code

## Commands
```bash
npm start    # Port 3001
npm test     # Jest (24 tests)
```
