/**
 * Мок-реализация API для разработки без бэкенда.
 * В проде заменить на реальные вызовы из api/client.js.
 */

import { REQUEST_STATUS, ROLE } from './types'

const STORAGE_REQUESTS = 'repair_requests'
const STORAGE_USERS = 'repair_users'

const defaultRequests = [
  {
    id: '1',
    client: 'Иван Петров',
    phone: '+7 999 123-45-67',
    address: 'ул. Ленина, 10, кв. 5',
    description: 'Не работает розетка в кухне',
    status: REQUEST_STATUS.NEW,
    createdAt: new Date().toISOString(),
    masterId: null,
    masterName: null,
  },
  {
    id: '2',
    client: 'Мария Сидорова',
    phone: '+7 999 765-43-21',
    address: 'пр. Мира, 25',
    description: 'Замена проводки в ванной',
    status: REQUEST_STATUS.ASSIGNED,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    masterId: 'm1',
    masterName: 'Алексей Мастеров',
  },
]

const defaultUsers = [
  { id: 'm1', login: 'master', password: 'master', role: ROLE.MASTER, name: 'Алексей Мастеров' },
  { id: 'd1', login: 'dispatcher', password: 'dispatcher', role: ROLE.DISPATCHER, name: 'Диспетчер' },
  { id: 'c1', login: 'client', password: 'client', role: ROLE.CLIENT, name: 'Клиент' },
]

function getRequests() {
  try {
    const raw = localStorage.getItem(STORAGE_REQUESTS)
    if (raw) return JSON.parse(raw)
  } catch (_) {}
  return [...defaultRequests]
}

function setRequests(list) {
  localStorage.setItem(STORAGE_REQUESTS, JSON.stringify(list))
}

function getUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_USERS)
    if (raw) return JSON.parse(raw)
  } catch (_) {}
  return [...defaultUsers]
}

let idCounter = 100

export const mockAuth = {
  async login(login, password) {
    const users = getUsers()
    const user = users.find((u) => u.login === login && u.password === password)
    if (!user) throw new Error('Неверный логин или пароль')
    const { password: _, ...rest } = user
    return { user: rest, token: 'mock-token-' + user.id }
  },
  async me() {
    const token = localStorage.getItem('token')
    if (!token || !token.startsWith('mock-token-')) return null
    const id = token.replace('mock-token-', '')
    const users = getUsers()
    const user = users.find((u) => u.id === id)
    if (!user) return null
    const { password: _, ...rest } = user
    return rest
  },
}

export const mockRequests = {
  async list(params = {}) {
    let list = getRequests()
    if (params.status) {
      list = list.filter((r) => r.status === params.status)
    }
    if (params.masterId) {
      list = list.filter((r) => r.masterId === params.masterId)
    }
    return list
  },
  async create(data) {
    const list = getRequests()
    const item = {
      id: String(++idCounter),
      client: data.client,
      phone: data.phone,
      address: data.address,
      description: data.description || '',
      status: REQUEST_STATUS.NEW,
      createdAt: new Date().toISOString(),
      masterId: null,
      masterName: null,
    }
    list.push(item)
    setRequests(list)
    return item
  },
  async get(id) {
    const list = getRequests()
    return list.find((r) => r.id === id) || null
  },
  async assign(id, masterId) {
    const list = getRequests()
    const users = getUsers()
    const master = users.find((u) => u.id === masterId)
    const item = list.find((r) => r.id === id)
    if (!item) throw new Error('Заявка не найдена')
    item.masterId = masterId
    item.masterName = master ? master.name : null
    item.status = REQUEST_STATUS.ASSIGNED
    setRequests(list)
    return item
  },
  async cancel(id) {
    const list = getRequests()
    const item = list.find((r) => r.id === id)
    if (!item) throw new Error('Заявка не найдена')
    item.status = REQUEST_STATUS.CANCELED
    setRequests(list)
    return item
  },
  async start(id) {
    const list = getRequests()
    const item = list.find((r) => r.id === id)
    if (!item) throw new Error('Заявка не найдена')
    item.status = REQUEST_STATUS.IN_PROGRESS
    setRequests(list)
    return item
  },
  async complete(id) {
    const list = getRequests()
    const item = list.find((r) => r.id === id)
    if (!item) throw new Error('Заявка не найдена')
    item.status = REQUEST_STATUS.DONE
    setRequests(list)
    return item
  },
}

export const mockMasters = {
  async list() {
    const users = getUsers()
    return users.filter((u) => u.role === ROLE.MASTER).map(({ id, name, login }) => ({ id, name, login }))
  },
}
