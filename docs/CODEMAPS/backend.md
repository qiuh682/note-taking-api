# Backend Codemap

> Generated: 2026-02-12 | Files: 8 source + 2 test | Lines: ~230

## Dependency Graph

```
server.js ──→ app.js ──┬→ folderRepository.js
                       ├→ noteRepository.js
                       ├→ noteService.js ──→ errors.js
                       ├→ validators.js ──→ zod
                       └→ middleware.js ──┬→ errors.js
                                         └→ validators.js
```

## File Details

### server.js (7 lines)
- Imports: `./app`
- Exports: none (entry point)
- `app.listen(PORT)` — PORT from env or 3001

### app.js (66 lines)
- Imports: express, cors, all source modules
- Exports: `{ app, folderRepo, noteRepo }`
- Creates Express app, wires middleware + routes
- 5 folder routes + 5 note routes + errorHandler

### errors.js (21 lines)
- Exports: `{ ApiError, NotFoundError, ValidationError }`
- `ApiError(statusCode, message)` — base class, `.isOperational = true`
- `NotFoundError(resource)` → 404
- `ValidationError(message)` → 400

### validators.js (34 lines)
- Imports: zod
- Exports: `{ createFolderSchema, updateFolderSchema, createNoteSchema, updateNoteSchema, idParamSchema }`
- Folder: name 1-100 chars
- Note: title 1-255, content default '', tags max 10 x 50 chars
- Update: `.refine()` requires at least one field
- ID: `z.coerce.number().int().positive()`

### middleware.js (32 lines)
- Imports: `./errors`, `./validators` (lazy)
- Exports: `{ validate, parseId, errorHandler }`
- `validate(schema)` → middleware, attaches `req.validated`
- `parseId` → parses `req.params.id`, attaches `req.resourceId`
- `errorHandler(err)` → ApiError → statusCode, else 500

### noteService.js (70 lines)
- Imports: `./errors`
- Exports: `{ NoteService }`
- Constructor: `(noteRepo, folderRepo)`
- Methods:

| Method | Logic |
|--------|-------|
| `getAllFolders()` | → folderRepo.findAll() |
| `getFolderById(id)` | → folderRepo.findById() or throw |
| `createFolder(data)` | → folderRepo.create() |
| `updateFolder(id, data)` | → folderRepo.update() or throw |
| `deleteFolder(id)` | → folderRepo.delete() or throw |
| `getAllNotes(filters)` | → noteRepo.findAll(filters) |
| `getNoteById(id)` | → noteRepo.findById() or throw |
| `createNote(data)` | Validates folderId exists → noteRepo.create() |
| `updateNote(id, data)` | Validates folderId exists → noteRepo.update() or throw |
| `deleteNote(id)` | → noteRepo.delete() or throw |

### folderRepository.js (44 lines)
- Exports: `{ FolderRepository }`
- Storage: module-scoped `folders[]` + `nextId`
- Methods: `findAll()`, `findById(id)`, `create(data)`, `update(id, data)`, `delete(id)`, `reset()`
- Immutable: uses spread + map/filter (never mutates)

### noteRepository.js (75 lines)
- Exports: `{ NoteRepository }`
- Storage: module-scoped `notes[]` + `nextId`
- Methods: `findAll(filters)`, `findById(id)`, `create(data)`, `update(id, data)`, `delete(id)`, `reset()`
- `findAll()` supports: `query` (title+content search), `folderId`, `tag`
- Search: case-insensitive `.includes()` on title + content

## Tests

### folders.test.js (7 tests)
- Uses supertest + `app` import
- `beforeEach` → `folderRepo.reset()`
- Tests: list empty, create, get by id, update, delete, 404 on missing, validation

### notes.test.js (17 tests)
- Uses supertest + `app` import
- `beforeEach` → `folderRepo.reset()` + `noteRepo.reset()`
- Tests: CRUD, tags, folderId validation, search by q/folder/tag, update validation

## API Routes

```
GET    /api/folders          → service.getAllFolders()
GET    /api/folders/:id      → parseId → service.getFolderById()
POST   /api/folders          → validate(createFolderSchema) → service.createFolder()
PUT    /api/folders/:id      → parseId → validate(updateFolderSchema) → service.updateFolder()
DELETE /api/folders/:id      → parseId → service.deleteFolder()

GET    /api/notes            → service.getAllNotes(filters)
GET    /api/notes/:id        → parseId → service.getNoteById()
POST   /api/notes            → validate(createNoteSchema) → service.createNote()
PUT    /api/notes/:id        → parseId → validate(updateNoteSchema) → service.updateNote()
DELETE /api/notes/:id        → parseId → service.deleteNote()
```
