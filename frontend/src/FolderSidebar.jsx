import { useState } from 'react'

export default function FolderSidebar({ folders, activeFolder, onSelect, onCreate }) {
  const [newName, setNewName] = useState('')

  const handleCreate = () => {
    const name = newName.trim()
    if (!name) return
    onCreate(name)
    setNewName('')
  }

  return (
    <div className="sidebar">
      <h2>Folders</h2>

      <button
        className={activeFolder === null ? 'active' : ''}
        onClick={() => onSelect(null)}
      >
        All Notes
      </button>

      {folders.map(f => (
        <button
          key={f.id}
          className={activeFolder === f.id ? 'active' : ''}
          onClick={() => onSelect(f.id)}
        >
          {f.name}
        </button>
      ))}

      <div className="new-folder">
        <input
          placeholder="New folder..."
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCreate()}
        />
        <button onClick={handleCreate}>+</button>
      </div>
    </div>
  )
}
