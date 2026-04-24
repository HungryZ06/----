const API_BASE = '/api'

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  }

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body)
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: '请求失败' }))
    throw new Error(error.message || '请求失败')
  }

  return response.json()
}

export async function getRecords() {
  return request('/records')
}

export async function createRecord(record) {
  return request('/records', {
    method: 'POST',
    body: record,
  })
}

export async function updateRecord(id, updates) {
  return request(`/records/${id}`, {
    method: 'PUT',
    body: updates,
  })
}

export async function deleteRecord(id) {
  return request(`/records/${id}`, {
    method: 'DELETE',
  })
}

export async function getCategories() {
  return request('/categories')
}