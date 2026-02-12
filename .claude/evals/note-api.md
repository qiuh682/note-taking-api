## EVAL: note-api
Created: 2026-02-12

### Capability Evals
- [ ] POST /api/folders creates a folder
- [ ] GET /api/folders lists all folders
- [ ] POST /api/notes creates a note with title, content, folderId, tags
- [ ] GET /api/notes lists all notes
- [ ] GET /api/notes?q=keyword searches by title and content
- [ ] GET /api/notes?folder=1 filters by folder
- [ ] GET /api/notes?tag=work filters by tag
- [ ] PUT /api/notes/:id updates a note
- [ ] DELETE /api/notes/:id deletes a note
- [ ] Invalid input returns 400 with clear error message
- [ ] Non-existent resource returns 404

### Regression Evals
- [ ] All Jest tests pass
- [ ] No console.log in source code

### Success Criteria
- pass@3 > 90% for capability evals
- pass^3 = 100% for regression evals
