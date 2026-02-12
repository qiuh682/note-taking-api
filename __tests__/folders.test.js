const request = require('supertest')
const { app, folderRepo } = require('../src/app')

beforeEach(() => {
  folderRepo.reset()
})

describe('GET /api/folders', () => {
  it('returns empty array initially', async () => {
    const res = await request(app).get('/api/folders')
    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([])
  })
})

describe('POST /api/folders', () => {
  it('creates a folder', async () => {
    const res = await request(app)
      .post('/api/folders')
      .send({ name: 'Work' })
    expect(res.status).toBe(201)
    expect(res.body.data.name).toBe('Work')
    expect(res.body.data.id).toBe(1)
  })

  it('rejects folder without name', async () => {
    const res = await request(app)
      .post('/api/folders')
      .send({})
    expect(res.status).toBe(400)
  })
})

describe('PUT /api/folders/:id', () => {
  it('updates folder name', async () => {
    await request(app).post('/api/folders').send({ name: 'Old' })
    const res = await request(app)
      .put('/api/folders/1')
      .send({ name: 'New' })
    expect(res.status).toBe(200)
    expect(res.body.data.name).toBe('New')
  })

  it('returns 404 for non-existent folder', async () => {
    const res = await request(app)
      .put('/api/folders/999')
      .send({ name: 'Test' })
    expect(res.status).toBe(404)
  })
})

describe('DELETE /api/folders/:id', () => {
  it('deletes existing folder', async () => {
    await request(app).post('/api/folders').send({ name: 'Temp' })
    const res = await request(app).delete('/api/folders/1')
    expect(res.status).toBe(200)
  })

  it('returns 404 for non-existent folder', async () => {
    const res = await request(app).delete('/api/folders/999')
    expect(res.status).toBe(404)
  })
})
