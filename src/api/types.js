// Статусы заявок
export const REQUEST_STATUS = {
  NEW: 'new',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
  CANCELED: 'canceled',
}

export const REQUEST_STATUS_LABELS = {
  [REQUEST_STATUS.NEW]: 'Новая',
  [REQUEST_STATUS.ASSIGNED]: 'Назначена',
  [REQUEST_STATUS.IN_PROGRESS]: 'В работе',
  [REQUEST_STATUS.DONE]: 'Выполнена',
  [REQUEST_STATUS.CANCELED]: 'Отменена',
}

// Роли пользователей
export const ROLE = {
  CLIENT: 'client',
  DISPATCHER: 'dispatcher',
  MASTER: 'master',
}

export const ROLE_LABELS = {
  [ROLE.CLIENT]: 'Клиент',
  [ROLE.DISPATCHER]: 'Диспетчер',
  [ROLE.MASTER]: 'Мастер',
}
