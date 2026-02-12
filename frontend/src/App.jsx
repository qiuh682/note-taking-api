import { useState, useEffect, useCallback } from 'react'
import { foldersApi, notesApi } from './api'
import FolderSidebar from './FolderSidebar'
import NoteList from './NoteList'
import NoteForm from './NoteForm'
import './App.css'

function App() {
  const [folders, setFolders] = useState([])
  const [notes, setNotes] = useState([])
  const [activeFolder, setActiveFolder] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [error, setError] = useState(null)

  const loadFolders = useCallback(async () => {
    try {
      const data = await foldersApi.list()
      setFolders(data)
    } catch (err) {
      setError('Failed to load folders: ' + err.message)
    }
  }, [])

  const loadNotes = useCallback(async () => {
    try {
      const params = {}
      if (searchQuery) params.q = searchQuery
      if (activeFolder) params.folder = activeFolder
      const data = await notesApi.list(params)
      setNotes(data)
    } catch (err) {
      setError('Failed to load notes: ' + err.message)
    }
  }, [searchQuery, activeFolder])

  useEffect(() => {
    loadFolders()
  }, [loadFolders])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const handleCreateFolder = async (name) => {
    try {
      await foldersApi.create(name)
      await loadFolders()
    } catch (err) {
      setError('Failed to create folder: ' + err.message)
    }
  }

  const handleSaveNote = async (data, id) => {
    try {
      if (id) {
        await notesApi.update(id, data)
      } else {
        await notesApi.create(data)
      }
      setShowForm(false)
      setEditingNote(null)
      await loadNotes()
    } catch (err) {
      setError('Failed to save note: ' + err.message)
    }
  }

  const handleDeleteNote = async (id) => {
    try {
      await notesApi.remove(id)
      if (editingNote?.id === id) {
        setEditingNote(null)
        setShowForm(false)
      }
      await loadNotes()
    } catch (err) {
      setError('Failed to delete note: ' + err.message)
    }
  }

  const handleSelectNote = (note) => {
    setEditingNote(note)
    setShowForm(true)
  }

  const handleNewNote = () => {
    setEditingNote(null)
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingNote(null)
  }

  return (
    <div className="app">
      <FolderSidebar
        folders={folders}
        activeFolder={activeFolder}
        onSelect={setActiveFolder}
        onCreate={handleCreateFolder}
      />

      <div className="main">
        <div className="toolbar">
          <input
            placeholder="Search notes..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <button className="btn btn-primary" onClick={handleNewNote}>
            + New Note
          </button>
        </div>

        {error && (
          <div style={{ padding: '12px 16px', background: '#fee', color: '#c00', borderBottom: '1px solid #fcc' }}>
            {error}
            <button onClick={() => setError(null)} style={{ marginLeft: 8, cursor: 'pointer', background: 'none', border: 'none', color: '#c00' }}>dismiss</button>
          </div>
        )}

        {showForm ? (
          <NoteForm
            note={editingNote}
            folders={folders}
            onSave={handleSaveNote}
            onCancel={handleCancel}
          />
        ) : (
          <NoteList
            notes={notes}
            selectedId={editingNote?.id}
            onSelect={handleSelectNote}
            onDelete={handleDeleteNote}
          />
        )}
      </div>
    </div>
  )
}

export default App
