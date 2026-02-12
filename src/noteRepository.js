let notes = []
let nextId = 1

class NoteRepository {
  findAll({ query, folderId, tag } = {}) {
    let result = [...notes]

    if (query) {
      const q = query.toLowerCase()
      result = result.filter(n =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      )
    }

    if (folderId) {
      result = result.filter(n => n.folderId === folderId)
    }

    if (tag) {
      const t = tag.toLowerCase()
      result = result.filter(n =>
        n.tags.some(nt => nt.toLowerCase() === t)
      )
    }

    return result
  }

  findById(id) {
    return notes.find(n => n.id === id) || null
  }

  create(data) {
    const note = {
      id: nextId++,
      title: data.title,
      content: data.content || '',
      folderId: data.folderId || null,
      tags: data.tags || [],
      createdAt: new Date().toISOString(),
      updatedAt: null
    }
    notes = [...notes, note]
    return note
  }

  update(id, updates) {
    const note = notes.find(n => n.id === id)
    if (!note) return null
    const updated = {
      ...note,
      ...updates,
      id: note.id,
      createdAt: note.createdAt,
      updatedAt: new Date().toISOString()
    }
    notes = notes.map(n => n.id === id ? updated : n)
    return updated
  }

  delete(id) {
    const note = notes.find(n => n.id === id)
    if (!note) return null
    notes = notes.filter(n => n.id !== id)
    return note
  }

  reset() {
    notes = []
    nextId = 1
  }
}

module.exports = { NoteRepository }
