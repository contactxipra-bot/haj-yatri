import { useState, useEffect } from 'react'
import api from '../../services/api'

function AdminAuditLogs() {
  const [logs, setLogs] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ action: '', entity: '', page: 1 })

  useEffect(() => {
    fetchLogs()
  }, [filters.page])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.action) params.append('action', filters.action)
      if (filters.entity) params.append('entity', filters.entity)
      params.append('page', filters.page)
      params.append('per_page', 20)

      const res = await api.get(`/admin/audit-logs?${params.toString()}`)
      setLogs(res.data.audit_logs || [])
      setPagination(res.data.pagination || {})
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setFilters({ ...filters, page: 1 })
    fetchLogs()
  }

  return (
    <div className="container mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>System Audit Logs</h2>
      </div>

      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <form className="row g-3" onSubmit={handleSearch}>
            <div className="col-md-4">
              <input type="text" className="form-control" placeholder="Filter by action (e.g. approve_application)" 
                value={filters.action} onChange={e => setFilters({...filters, action: e.target.value})} />
            </div>
            <div className="col-md-4">
              <input type="text" className="form-control" placeholder="Filter by entity (e.g. application)" 
                value={filters.entity} onChange={e => setFilters({...filters, entity: e.target.value})} />
            </div>
            <div className="col-md-4 d-flex gap-2">
              <button type="submit" className="btn btn-primary w-100">Filter</button>
              <button type="button" className="btn btn-outline-secondary w-100" onClick={() => {
                setFilters({ action: '', entity: '', page: 1 })
              }}>Reset</button>
            </div>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="text-center my-5">Loading...</div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>User ID</th>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>Entity ID</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr><td colSpan="5" className="text-center py-4">No audit logs found.</td></tr>
                  ) : (
                    logs.map(log => (
                      <tr key={log.id}>
                        <td>{log.user_id}</td>
                        <td><span className="badge bg-secondary">{log.action}</span></td>
                        <td>{log.entity}</td>
                        <td>{log.entity_id}</td>
                        <td>{new Date(log.created_at).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="card-footer bg-white border-0 py-3">
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted small">
                  Showing page {pagination.page} of {pagination.pages} (Total: {pagination.total})
                </span>
                <div className="btn-group">
                  <button 
                    className="btn btn-sm btn-outline-primary" 
                    disabled={!pagination.has_prev}
                    onClick={() => setFilters({...filters, page: filters.page - 1})}
                  >
                    Previous
                  </button>
                  <button 
                    className="btn btn-sm btn-outline-primary" 
                    disabled={!pagination.has_next}
                    onClick={() => setFilters({...filters, page: filters.page + 1})}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminAuditLogs
