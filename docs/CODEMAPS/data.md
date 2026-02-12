# Data Models Codemap

> Generated: 2026-02-12

## Schemas (Zod — validators.js)

### createFolderSchema
```
{ name: string, min 1, max 100 }
```

### updateFolderSchema
```
{ name: string, min 1, max 100 }
```

### createNoteSchema
```
{
  title:    string, min 1, max 255       (required)
  content:  string, default ""           (optional)
  folderId: number, int, positive        (optional)
  tags:     string[], max 10, each max 50 (default [])
}
```

### updateNoteSchema
```
{
  title:    string, min 1, max 255       (optional)
  content:  string                       (optional)
  folderId: number|null, int, positive   (optional, nullable)
  tags:     string[], max 10, each max 50 (optional)
}
.refine: at least one field required
```

### idParamSchema
```
z.coerce.number().int().positive()
```

## Storage Shapes (In-Memory)

### Folder
```javascript
{
  id:        number     // auto-increment
  name:      string     // 1-100 chars
  createdAt: string     // ISO 8601
}
```

### Note
```javascript
{
  id:        number     // auto-increment
  title:     string     // 1-255 chars
  content:   string     // default ""
  folderId:  number|null // FK to folder.id
  tags:      string[]   // max 10
  createdAt: string     // ISO 8601
  updatedAt: string|null // ISO 8601, set on update
}
```

## API Response Format

```javascript
// Success
{ success: true, data: T }

// Error
{ success: false, error: "message" }
```

## Frontend State Shape (App.jsx)

```javascript
{
  folders:      Folder[]      // from GET /api/folders
  notes:        Note[]        // from GET /api/notes (filtered)
  activeFolder: number|null   // selected folder ID
  searchQuery:  string        // search input text
  showForm:     boolean       // form visible vs list visible
  editingNote:  Note|null     // note being edited
  error:        string|null   // error banner text
}
```

## Relationships

```
Folder 1 ←──── N Note (via note.folderId)
Note   1 ────→ N Tag  (embedded string array)
```

- Folder deletion does NOT cascade to notes (notes keep orphan folderId)
- Tags are denormalized (stored directly on note, no tag table)
- No unique constraints (duplicate folder names allowed)
