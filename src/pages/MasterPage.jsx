import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { requestsApi } from '../api/client'
import { REQUEST_STATUS, REQUEST_STATUS_LABELS } from '../api/types'

function StatusBadge({ status }) {
  const cls = `badge badge-${status}`
  return <span className={cls}>{REQUEST_STATUS_LABELS[status] || status}</span>
}

export default function MasterPage() {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState(null)

  async function load() {
    if (!user?.id) return
    setLoading(true)
    try {
      const list = await requestsApi.list({ masterId: user.id })
      setRequests(list)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [user?.id])

  async function handleStart(id) {
    setActionId(id)
    try {
      await requestsApi.start(id)
      load()
    } finally {
      setActionId(null)
    }
  }

  async function handleComplete(id) {
    setActionId(id)
    try {
      await requestsApi.complete(id)
      load()
    } finally {
      setActionId(null)
    }
  }

  return (
    <div className="app">
      <div className="page-header">
        <h1>Панель мастера</h1>
        <p style={{ color: 'var(--text-muted)', margin: '8px 0 0', fontSize: 14 }}>
          Заявки, назначенные на вас
        </p>
      </div>
      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Загрузка…</p>
      ) : requests.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Нет назначенных заявок</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {requests.map((r) => (
            <div key={r.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ marginBottom: 4 }}>
                    <strong>#{r.id}</strong> — {r.client} · {r.phone}
                  </div>
                  <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                    {r.address}
                  </div>
                  {r.description && (
                    <div style={{ marginTop: 8, fontSize: 14 }}>{r.description}</div>
                  )}
                  <div style={{ marginTop: 8 }}>
                    <StatusBadge status={r.status} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {r.status === REQUEST_STATUS.ASSIGNED && (
                    <button
                      type="button"
                      className="btn btn-success"
                      disabled={actionId === r.id}
                      onClick={() => handleStart(r.id)}
                    >
                      {actionId === r.id ? '…' : 'Взять в работу'}
                    </button>
                  )}
                  {r.status === REQUEST_STATUS.IN_PROGRESS && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={actionId === r.id}
                      onClick={() => handleComplete(r.id)}
                    >
                      {actionId === r.id ? '…' : 'Завершить'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
