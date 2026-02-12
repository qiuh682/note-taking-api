const { NotFoundError } = require('./errors')

class NoteService {
  constructor(noteRepo, folderRepo) {
    this.noteRepo = noteRepo
    this.folderRepo = folderRepo
  }

  getAllFolders() {
    return this.folderRepo.findAll()
  }

  getFolderById(id) {
    const folder = this.folderRepo.findById(id)
    if (!folder) throw new NotFoundError('Folder')
    return folder
  }

  createFolder(data) {
    return this.folderRepo.create(data)
  }

  updateFolder(id, data) {
    const folder = this.folderRepo.update(id, data)
    if (!folder) throw new NotFoundError('Folder')
    return folder
  }

  deleteFolder(id) {
    const folder = this.folderRepo.delete(id)
    if (!folder) throw new NotFoundError('Folder')
    return folder
  }

  getAllNotes(filters) {
    return this.noteRepo.findAll(filters)
  }

  getNoteById(id) {
    const note = this.noteRepo.findById(id)
    if (!note) throw new NotFoundError('Note')
    return note
  }

  createNote(data) {
    if (data.folderId) {
      const folder = this.folderRepo.findById(data.folderId)
      if (!folder) throw new NotFoundError('Folder')
    }
    return this.noteRepo.create(data)
  }

  updateNote(id, data) {
    if (data.folderId) {
      const folder = this.folderRepo.findById(data.folderId)
      if (!folder) throw new NotFoundError('Folder')
    }
    const note = this.noteRepo.update(id, data)
    if (!note) throw new NotFoundError('Note')
    return note
  }

  deleteNote(id) {
    const note = this.noteRepo.delete(id)
    if (!note) throw new NotFoundError('Note')
    return note
  }
}

module.exports = { NoteService }
