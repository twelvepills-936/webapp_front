import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestsApi } from '../api/client'

export default function CreateRequestPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    client: '',
    phone: '',
    address: '',
    description: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdId, setCreatedId] = useState(null)

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const created = await requestsApi.create(form)
      setCreatedId(created.id)
      setForm({ client: '', phone: '', address: '', description: '' })
    } catch (err) {
      setError(err.body?.error || err.message || 'Ошибка создания заявки')
    } finally {
      setSubmitting(false)
    }
  }

  if (createdId) {
    return (
      <div className="app">
        <div className="card" style={{ maxWidth: 480, margin: '40px auto' }}>
          <div className="page-header">
            <h1>Заявка создана</h1>
          </div>
          <p style={{ marginBottom: 16 }}>
            Номер заявки: <strong>#{createdId}</strong>. Статус: <span className="badge badge-new">Новая</span>.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" className="btn btn-primary" onClick={() => setCreatedId(null)}>
              Создать ещё заявку
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
              На главную
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="page-header">
        <h1>Новая заявка в ремонтную службу</h1>
      </div>
      <div className="card" style={{ maxWidth: 560 }}>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ marginBottom: 16, padding: 12, background: 'rgba(248,81,73,0.15)', borderRadius: 8, color: 'var(--danger)', fontSize: 14 }}>
              {error}
            </div>
          )}
          <div className="form-group">
            <label>Клиент (ФИО)</label>
            <input
              value={form.client}
              onChange={(e) => update('client', e.target.value)}
              placeholder="Иванов Иван Иванович"
              required
            />
          </div>
          <div className="form-group">
            <label>Телефон</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              placeholder="+7 999 123-45-67"
              required
            />
          </div>
          <div className="form-group">
            <label>Адрес</label>
            <input
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              placeholder="ул. Примерная, 1, кв. 1"
              required
            />
          </div>
          <div className="form-group">
            <label>Описание</label>
            <textarea
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="Опишите неисправность или вид работ"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Создание…' : 'Создать заявку'}
          </button>
        </form>
      </div>
    </div>
  )
}
