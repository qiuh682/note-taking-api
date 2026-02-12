let folders = []
let nextId = 1

class FolderRepository {
  findAll() {
    return [...folders]
  }

  findById(id) {
    return folders.find(f => f.id === id) || null
  }

  create(data) {
    const folder = {
      id: nextId++,
      name: data.name,
      createdAt: new Date().toISOString()
    }
    folders = [...folders, folder]
    return folder
  }

  update(id, updates) {
    const folder = folders.find(f => f.id === id)
    if (!folder) return null
    const updated = { ...folder, ...updates, id: folder.id, createdAt: folder.createdAt }
    folders = folders.map(f => f.id === id ? updated : f)
    return updated
  }

  delete(id) {
    const folder = folders.find(f => f.id === id)
    if (!folder) return null
    folders = folders.filter(f => f.id !== id)
    return folder
  }

  reset() {
    folders = []
    nextId = 1
  }
}

module.exports = { FolderRepository }
