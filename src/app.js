const express = require('express')
const cors = require('cors')
const { FolderRepository } = require('./folderRepository')
const { NoteRepository } = require('./noteRepository')
const { NoteService } = require('./noteService')
const { createFolderSchema, updateFolderSchema, createNoteSchema, updateNoteSchema } = require('./validators')
const { validate, parseId, errorHandler } = require('./middleware')

const app = express()
app.use(cors())
app.use(express.json({ limit: '10kb' }))

const folderRepo = new FolderRepository()
const noteRepo = new NoteRepository()
const service = new NoteService(noteRepo, folderRepo)

// --- Folder routes ---
app.get('/api/folders', (req, res) => {
  res.json({ success: true, data: service.getAllFolders() })
})

app.get('/api/folders/:id', parseId, (req, res) => {
  res.json({ success: true, data: service.getFolderById(req.resourceId) })
})

app.post('/api/folders', validate(createFolderSchema), (req, res) => {
  res.status(201).json({ success: true, data: service.createFolder(req.validated) })
})

app.put('/api/folders/:id', parseId, validate(updateFolderSchema), (req, res) => {
  res.json({ success: true, data: service.updateFolder(req.resourceId, req.validated) })
})

app.delete('/api/folders/:id', parseId, (req, res) => {
  res.json({ success: true, data: service.deleteFolder(req.resourceId) })
})

// --- Note routes ---
app.get('/api/notes', (req, res) => {
  const filters = {
    query: req.query.q || undefined,
    folderId: req.query.folder ? Number(req.query.folder) : undefined,
    tag: req.query.tag || undefined
  }
  res.json({ success: true, data: service.getAllNotes(filters) })
})

app.get('/api/notes/:id', parseId, (req, res) => {
  res.json({ success: true, data: service.getNoteById(req.resourceId) })
})

app.post('/api/notes', validate(createNoteSchema), (req, res) => {
  res.status(201).json({ success: true, data: service.createNote(req.validated) })
})

app.put('/api/notes/:id', parseId, validate(updateNoteSchema), (req, res) => {
  res.json({ success: true, data: service.updateNote(req.resourceId, req.validated) })
})

app.delete('/api/notes/:id', parseId, (req, res) => {
  res.json({ success: true, data: service.deleteNote(req.resourceId) })
})

app.use(errorHandler)

module.exports = { app, folderRepo, noteRepo }
