import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login: doLogin } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await doLogin(login, password)
      if (user.role === 'dispatcher') navigate('/dispatcher', { replace: true })
      else if (user.role === 'master') navigate('/master', { replace: true })
      else navigate('/create', { replace: true })
    } catch (err) {
      const body = err.body
      const isConnectionError =
        !err.status ||
        err.message === 'Failed to fetch' ||
        /ECONNREFUSED|NetworkError|network/i.test(String(err.message))
      const msg = isConnectionError
        ? 'Не удалось подключиться к серверу. Запустите бэкенд (порт 8000).'
        : (typeof body === 'object' && (body?.error || body?.message)) ||
          (typeof body === 'string' && body) ||
          err.message ||
          'Ошибка входа'
      setError(err.status === 500 ? `Ошибка сервера (500): ${msg}` : msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app">
      <div className="card" style={{ maxWidth: 360, margin: '60px auto' }}>
        <div className="page-header">
          <h1>Вход</h1>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 0', fontSize: 14 }}>
            Ремонтная служба — приём и обработка заявок
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ marginBottom: 16, padding: 12, background: 'rgba(248,81,73,0.15)', borderRadius: 8, color: 'var(--danger)', fontSize: 14 }}>
              {error}
            </div>
          )}
          <div className="form-group">
            <label>Логин</label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="client / dispatcher / master"
              required
              autoComplete="username"
            />
          </div>
          <div className="form-group">
            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Вход…' : 'Войти'}
          </button>
        </form>
        <p style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
          Тестовые пользователи: client/client, dispatcher/dispatcher, master/master
        </p>
      </div>
    </div>
  )
}
