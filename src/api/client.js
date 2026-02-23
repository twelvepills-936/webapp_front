/**
 * API-клиент для бэкенда.
 * Базовый URL: /api — проксируется на backend (см. vite.config.js).
 * Замените вызовы на реальные эндпоинты вашего бэкенда.
 */

const API_BASE = '/api'

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`
  const token = localStorage.getItem('token')
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  }
  const res = await fetch(url, { ...options, headers })
  if (!res.ok) {
    const err = new Error(res.statusText || 'Ошибка запроса')
    err.status = res.status
    const text = await res.text()
    try {
      err.body = JSON.parse(text)
    } catch {
      err.body = text
    }
    throw err
  }
  const contentType = res.headers.get('content-type')
  if (contentType && contentType.includes('application/json')) {
    return res.json()
  }
  return res.text()
}

// ——— Авторизация ———
export const authApi = {
  login(login, password) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    })
  },
  logout() {
    return request('/auth/logout', { method: 'POST' })
  },
  me() {
    return request('/auth/me')
  },
}

// ——— Заявки ———
export const requestsApi = {
  list(params = {}) {
    const q = new URLSearchParams(params).toString()
    return request(`/requests${q ? `?${q}` : ''}`)
  },
  create(data) {
    return request('/requests', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },
  get(id) {
    return request(`/requests/${id}`)
  },
  assign(id, masterId) {
    return request(`/requests/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ masterId }),
    })
  },
  cancel(id) {
    return request(`/requests/${id}/cancel`, { method: 'PATCH' })
  },
  start(id) {
    return request(`/requests/${id}/start`, { method: 'PATCH' })
  },
  complete(id) {
    return request(`/requests/${id}/complete`, { method: 'PATCH' })
  },
}

// ——— Мастера (для выбора при назначении) ———
export const mastersApi = {
  list() {
    return request('/masters')
  },
}
