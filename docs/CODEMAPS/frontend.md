# Frontend Codemap

> Generated: 2026-02-12 | Files: 6 source + 1 test | Lines: ~280

## Component Tree

```
main.jsx
  └→ App.jsx
       ├→ FolderSidebar.jsx
       ├→ NoteList.jsx (when showForm=false)
       └→ NoteForm.jsx  (when showForm=true)
```

## Dependency Graph

```
main.jsx ──→ App.jsx ──┬→ api.js (foldersApi, notesApi)
                       ├→ FolderSidebar.jsx
                       ├→ NoteList.jsx
                       ├→ NoteForm.jsx
                       └→ App.css
index.css (global styles, imported by main.jsx)
```

## File Details

### main.jsx (10 lines)
- Entry point, renders `<App />` in StrictMode
- Imports: react-dom, index.css, App.jsx

### api.js (42 lines)
- Base URL: `http://localhost:3001/api` (direct CORS, no proxy)
- `request(path, options)` — generic fetch wrapper, returns `json.data`
- Exports:

| API | Methods |
|-----|---------|
| `foldersApi` | `list()`, `create(name)`, `remove(id)` |
| `notesApi` | `list(params)`, `create(note)`, `update(id, note)`, `remove(id)` |

- `notesApi.list()` supports query params: `q`, `folder`, `tag`

### App.jsx (146 lines)
- State:

| State | Type | Purpose |
|-------|------|---------|
| `folders` | Array | All folders from API |
| `notes` | Array | Filtered notes from API |
| `activeFolder` | Number/null | Selected folder ID |
| `searchQuery` | String | Search input value |
| `showForm` | Boolean | Show form vs list |
| `editingNote` | Object/null | Note being edited |
| `error` | String/null | Error banner message |

- Handlers:

| Handler | Action |
|---------|--------|
| `loadFolders()` | GET /api/folders → setFolders |
| `loadNotes()` | GET /api/notes?q=&folder= → setNotes |
| `handleCreateFolder(name)` | POST /api/folders → reload |
| `handleSaveNote(data, id)` | POST or PUT /api/notes → reload |
| `handleDeleteNote(id)` | DELETE /api/notes/:id → reload |
| `handleSelectNote(note)` | Set editingNote + showForm |
| `handleNewNote()` | Clear editingNote + showForm |
| `handleCancel()` | Hide form |

- Effects: `loadFolders` on mount, `loadNotes` on searchQuery/activeFolder change

### FolderSidebar.jsx (45 lines)
- Props: `folders`, `activeFolder`, `onSelect`, `onCreate`
- Local state: `newName` (new folder input)
- Renders: "All Notes" button + folder buttons + new folder input
- Enter key triggers create

### NoteList.jsx (39 lines)
- Props: `notes`, `selectedId`, `onSelect`, `onDelete`
- Renders: note cards with title, content preview, tags, delete button
- Empty state: "No notes yet" message
- Delete uses `e.stopPropagation()` to prevent card click

### NoteForm.jsx (100 lines)
- Props: `note`, `folders`, `onSave`, `onCancel`
- Local state: `title`, `content`, `folderId`, `tagsInput`
- `useEffect` syncs form from `note` prop (edit mode)
- Tags: comma-separated string → array on submit
- Shows "Edit Note" or "New Note" heading

## Styles (index.css)

| Class | Purpose |
|-------|---------|
| `.app` | Flex row layout (sidebar + main) |
| `.sidebar` | Dark sidebar, 250px wide |
| `.toolbar` | Search input + new note button |
| `.note-list` | Grid of note cards |
| `.note-card` | Card with hover/selected states |
| `.note-editor` | Form container |
| `.form-group` | Label + input wrapper |
| `.tag` | Inline tag pill |
| `.btn-primary/danger/ghost` | Button variants |
| `.empty-state` | Centered empty message |

## E2E Tests (note-app.spec.js)

- 17 tests across 7 journeys
- Test isolation: `seedBackend()` in beforeEach deletes all data via API, re-seeds 2 folders + 3 notes
- Base URLs: Vite at 5173, API at 3001

| Journey | Tests |
|---------|-------|
| Page load | 1 |
| Create folder | 2 |
| Folder filtering | 3 |
| Search | 4 |
| Create note | 2 |
| Edit note | 2 |
| Delete note | 2 |
| Full workflow | 1 |
