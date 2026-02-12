## EVAL: note-api
Created: 2026-02-12

### Capability Evals
- [x] POST /api/folders creates a folder
- [x] GET /api/folders lists all folders
- [x] POST /api/notes creates a note with title, content, folderId, tags
- [x] GET /api/notes lists all notes
- [x] GET /api/notes?q=keyword searches by title and content
- [x] GET /api/notes?folder=1 filters by folder
- [x] GET /api/notes?tag=work filters by tag
- [x] PUT /api/notes/:id updates a note
- [x] DELETE /api/notes/:id deletes a note
- [x] Invalid input returns 400 with clear error message
- [x] Non-existent resource returns 404

### Regression Evals
- [x] All Jest tests pass (24/24)
- [x] No console.log in source code

### Success Criteria
- pass@3 > 90% for capability evals  ✅ ACHIEVED (pass@1 = 100%)
- pass^3 = 100% for regression evals ✅ ACHIEVED

### Status: SHIP IT
