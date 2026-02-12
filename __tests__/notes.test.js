const request = require('supertest')
const { app, folderRepo, noteRepo } = require('../src/app')

beforeEach(() => {
  folderRepo.reset()
  noteRepo.reset()
})

describe('POST /api/notes', () => {
  it('creates a note', async () => {
    const res = await request(app)
      .post('/api/notes')
      .send({ title: 'My first note', content: '# Hello world' })
    expect(res.status).toBe(201)
    expect(res.body.data.title).toBe('My first note')
    expect(res.body.data.content).toBe('# Hello world')
    expect(res.body.data.tags).toEqual([])
  })

  it('creates a note with tags', async () => {
    const res = await request(app)
      .post('/api/notes')
      .send({ title: 'Tagged note', tags: ['work', 'important'] })
    expect(res.status).toBe(201)
    expect(res.body.data.tags).toEqual(['work', 'important'])
  })

  it('creates a note in a folder', async () => {
    await request(app).post('/api/folders').send({ name: 'Work' })
    const res = await request(app)
      .post('/api/notes')
      .send({ title: 'Work note', folderId: 1 })
    expect(res.status).toBe(201)
    expect(res.body.data.folderId).toBe(1)
  })

  it('rejects note with non-existent folder', async () => {
    const res = await request(app)
      .post('/api/notes')
      .send({ title: 'Bad folder', folderId: 999 })
    expect(res.status).toBe(404)
  })

  it('rejects note without title', async () => {
    const res = await request(app)
      .post('/api/notes')
      .send({ content: 'No title' })
    expect(res.status).toBe(400)
  })
})

describe('GET /api/notes', () => {
  beforeEach(async () => {
    await request(app).post('/api/folders').send({ name: 'Work' })
    await request(app).post('/api/folders').send({ name: 'Personal' })
    await request(app).post('/api/notes').send({
      title: 'Meeting notes', content: 'Discuss Q1 budget', folderId: 1, tags: ['work', 'meeting']
    })
    await request(app).post('/api/notes').send({
      title: 'Grocery list', content: 'Buy milk and eggs', folderId: 2, tags: ['personal']
    })
    await request(app).post('/api/notes').send({
      title: 'Project ideas', content: 'Build a note-taking app', folderId: 1, tags: ['work', 'ideas']
    })
  })

  it('returns all notes', async () => {
    const res = await request(app).get('/api/notes')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(3)
  })

  it('searches by title', async () => {
    const res = await request(app).get('/api/notes?q=meeting')
    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].title).toBe('Meeting notes')
  })

  it('searches by content', async () => {
    const res = await request(app).get('/api/notes?q=milk')
    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].title).toBe('Grocery list')
  })

  it('search is case-insensitive', async () => {
    const res = await request(app).get('/api/notes?q=MEETING')
    expect(res.body.data).toHaveLength(1)
  })

  it('filters by folder', async () => {
    const res = await request(app).get('/api/notes?folder=1')
    expect(res.body.data).toHaveLength(2)
  })

  it('filters by tag', async () => {
    const res = await request(app).get('/api/notes?tag=meeting')
    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].title).toBe('Meeting notes')
  })

  it('returns empty array for no matches', async () => {
    const res = await request(app).get('/api/notes?q=nonexistent')
    expect(res.body.data).toHaveLength(0)
  })
})

describe('PUT /api/notes/:id', () => {
  beforeEach(async () => {
    await request(app).post('/api/notes').send({ title: 'Original', content: 'Old content' })
  })

  it('updates title', async () => {
    const res = await request(app)
      .put('/api/notes/1')
      .send({ title: 'Updated' })
    expect(res.status).toBe(200)
    expect(res.body.data.title).toBe('Updated')
    expect(res.body.data.content).toBe('Old content')
  })

  it('updates tags', async () => {
    const res = await request(app)
      .put('/api/notes/1')
      .send({ tags: ['new-tag'] })
    expect(res.status).toBe(200)
    expect(res.body.data.tags).toEqual(['new-tag'])
  })

  it('returns 404 for non-existent note', async () => {
    const res = await request(app)
      .put('/api/notes/999')
      .send({ title: 'Nope' })
    expect(res.status).toBe(404)
  })
})

describe('DELETE /api/notes/:id', () => {
  it('deletes existing note', async () => {
    await request(app).post('/api/notes').send({ title: 'To delete' })
    const res = await request(app).delete('/api/notes/1')
    expect(res.status).toBe(200)

    const listRes = await request(app).get('/api/notes')
    expect(listRes.body.data).toHaveLength(0)
  })

  it('returns 404 for non-existent note', async () => {
    const res = await request(app).delete('/api/notes/999')
    expect(res.status).toBe(404)
  })
})
