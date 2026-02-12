export default function NoteList({ notes, selectedId, onSelect, onDelete }) {
  if (notes.length === 0) {
    return (
      <div className="empty-state">
        <p>No notes yet. Click "+ New Note" to create one.</p>
      </div>
    )
  }

  return (
    <div className="note-list">
      {notes.map(note => (
        <div
          key={note.id}
          className={`note-card${selectedId === note.id ? ' selected' : ''}`}
          onClick={() => onSelect(note)}
        >
          <div className="note-card-header">
            <h3>{note.title}</h3>
            <button
              className="btn btn-danger"
              onClick={e => { e.stopPropagation(); onDelete(note.id) }}
            >
              Delete
            </button>
          </div>
          {note.content && <p>{note.content}</p>}
          {note.tags.length > 0 && (
            <div className="tags">
              {note.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
