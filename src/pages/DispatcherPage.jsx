import { useState, useEffect } from 'react'
import { requestsApi, mastersApi } from '../api/client'
import { REQUEST_STATUS, REQUEST_STATUS_LABELS } from '../api/types'

function StatusBadge({ status }) {
  const cls = `badge badge-${status}`
  return <span className={cls}>{REQUEST_STATUS_LABELS[status] || status}</span>
}

export default function DispatcherPage() {
  const [requests, setRequests] = useState([])
  const [masters, setMasters] = useState([])
  const [filterStatus, setFilterStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [assigningId, setAssigningId] = useState(null)
  const [cancelId, setCancelId] = useState(null)
  const [assignMasterId, setAssignMasterId] = useState({})

  async function load() {
    setLoading(true)
    try {
      const [reqList, masterList] = await Promise.all([
        requestsApi.list(filterStatus ? { status: filterStatus } : {}),
        mastersApi.list(),
      ])
      setRequests(reqList)
      setMasters(masterList)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [filterStatus])

  async function handleAssign(id) {
    const masterId = assignMasterId[id]
    if (!masterId) return
    setAssigningId(id)
    try {
      await requestsApi.assign(id, masterId)
      setAssignMasterId((prev) => ({ ...prev, [id]: undefined }))
      load()
    } finally {
      setAssigningId(null)
    }
  }

  async function handleCancel(id) {
    setCancelId(id)
    try {
      await requestsApi.cancel(id)
      load()
    } finally {
      setCancelId(null)
    }
  }

  return (
    <div className="app">
      <div className="page-header">
        <h1>Панель диспетчера</h1>
      </div>
      <div className="form-group" style={{ maxWidth: 280, marginBottom: 24 }}>
        <label>Фильтр по статусу</label>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">Все</option>
          {Object.entries(REQUEST_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Загрузка…</p>
      ) : requests.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Заявок нет</p>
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
                    {r.masterName && (
                      <span style={{ marginLeft: 8, fontSize: 14, color: 'var(--text-muted)' }}>
                        Мастер: {r.masterName}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  {r.status === REQUEST_STATUS.NEW && (
                    <>
                      <select
                        value={assignMasterId[r.id] || ''}
                        onChange={(e) => setAssignMasterId((prev) => ({ ...prev, [r.id]: e.target.value }))}
                        style={{ minWidth: 160 }}
                      >
                        <option value="">Выберите мастера</option>
                        {masters.map((m) => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={!assignMasterId[r.id] || assigningId === r.id}
                        onClick={() => handleAssign(r.id)}
                      >
                        {assigningId === r.id ? '…' : 'Назначить'}
                      </button>
                    </>
                  )}
                  {(r.status === REQUEST_STATUS.NEW || r.status === REQUEST_STATUS.ASSIGNED) && (
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={cancelId === r.id}
                      onClick={() => handleCancel(r.id)}
                    >
                      {cancelId === r.id ? '…' : 'Отменить'}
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
