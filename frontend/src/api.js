const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  categories: {
    list: () => request('/categories'),
    create: (data) => request('/categories', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
  },
  units: {
    list: () => request('/units'),
    create: (data) => request('/units', { method: 'POST', body: JSON.stringify(data) }),
  },
  items: {
    list: (params = {}) => request(`/items?${new URLSearchParams(params)}`),
    create: (data) => request('/items', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/items/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    remove: (id) => request(`/items/${id}`, { method: 'DELETE' }),
  },
  warehouses: {
    list: () => request('/warehouses'),
    create: (data) => request('/warehouses', { method: 'POST', body: JSON.stringify(data) }),
  },
  stock: {
    list: (params = {}) => request(`/stock?${new URLSearchParams(params)}`),
  },
  suppliers: {
    list: () => request('/suppliers'),
    create: (data) => request('/suppliers', { method: 'POST', body: JSON.stringify(data) }),
  },
  movements: {
    list: (params = {}) => request(`/movements?${new URLSearchParams(params)}`),
    create: (data) => request('/movements', { method: 'POST', body: JSON.stringify(data) }),
    transfer: (data) => request('/movements/transfer', { method: 'POST', body: JSON.stringify(data) }),
  },
  equipment: {
    list: () => request('/equipment'),
    create: (data) => request('/equipment', { method: 'POST', body: JSON.stringify(data) }),
  },
  dashboard: {
    summary: () => request('/dashboard/summary'),
  },
  importItems: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return fetch(`${BASE}/import/items`, { method: 'POST', body: formData }).then((r) => r.json())
  },
}
