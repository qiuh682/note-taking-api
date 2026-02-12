import { useState, useEffect } from 'react'

export default function NoteForm({ note, folders, onSave, onCancel }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [folderId, setFolderId] = useState('')
  const [tagsInput, setTagsInput] = useState('')

  const isEdit = Boolean(note)

  useEffect(() => {
    if (note) {
      setTitle(note.title)
      setContent(note.content || '')
      setFolderId(note.folderId ? String(note.folderId) : '')
      setTagsInput(note.tags.join(', '))
    } else {
      setTitle('')
      setContent('')
      setFolderId('')
      setTagsInput('')
    }
  }, [note])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)

    const data = {
      title: title.trim(),
      content,
      tags,
    }

    if (folderId) {
      data.folderId = Number(folderId)
    }

    onSave(data, note?.id)
  }

  return (
    <div className="note-editor">
      <h2>{isEdit ? 'Edit Note' : 'New Note'}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Note title"
            required
          />
        </div>

        <div className="form-group">
          <label>Content</label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Write your note..."
          />
        </div>

        <div className="form-group">
          <label>Folder</label>
          <select value={folderId} onChange={e => setFolderId(e.target.value)}>
            <option value="">No folder</option>
            {folders.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Tags (comma-separated)</label>
          <input
            value={tagsInput}
            onChange={e => setTagsInput(e.target.value)}
            placeholder="work, important, ideas"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {isEdit ? 'Update' : 'Create'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
