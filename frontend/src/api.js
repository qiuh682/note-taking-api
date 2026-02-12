const BASE = 'http://localhost:3001/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const json = await res.json()
  if (!res.ok) {
    throw new Error(json.error || `Request failed: ${res.status}`)
  }
  return json.data
}

export const foldersApi = {
  list: () => request('/folders'),
  create: (name) => request('/folders', {
    method: 'POST',
    body: JSON.stringify({ name }),
  }),
  remove: (id) => request(`/folders/${id}`, { method: 'DELETE' }),
}

export const notesApi = {
  list: (params = {}) => {
    const query = new URLSearchParams()
    if (params.q) query.set('q', params.q)
    if (params.folder) query.set('folder', params.folder)
    if (params.tag) query.set('tag', params.tag)
    const qs = query.toString()
    return request(`/notes${qs ? `?${qs}` : ''}`)
  },
  create: (note) => request('/notes', {
    method: 'POST',
    body: JSON.stringify(note),
  }),
  update: (id, note) => request(`/notes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(note),
  }),
  remove: (id) => request(`/notes/${id}`, { method: 'DELETE' }),
}
