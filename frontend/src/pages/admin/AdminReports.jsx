import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function AdminReports() {
  const [reportType, setReportType] = useState('applications')
  const [data, setData] = useState({ data: [], audit_logs: [], pagination: {} })
  const [loading, setLoading] = useState(false)

  const fetchReport = async () => {
    setLoading(true)
    try {
      let endpoint = `/admin/reports/${reportType}`
      if (reportType === 'audit-logs') endpoint = `/admin/audit-logs`
      
      const res = await api.get(endpoint)
      setData(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>System Reports</h2>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body d-flex gap-3 align-items-end">
          <div className="flex-grow-1">
            <label>Select Report Type:</label>
            <select className="form-select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
              <option value="applications">Applications Report</option>
              <option value="payments">Payments Report</option>
              <option value="documents">Documents Report</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={fetchReport}>Generate Report</button>
        </div>
      </div>

      {loading ? (
        <p>Loading report data...</p>
      ) : data.data && data.data.length > 0 ? (
        <div className="table-responsive bg-white border p-3">
          <table className="table table-striped table-sm">
            <thead className="table-dark">
              <tr>
                {Object.keys(data.data[0]).map(key => <th key={key} className="text-capitalize">{key.replace('_', ' ')}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.data.map((row, i) => (
                <tr key={i}>
                  {Object.values(row).map((val, j) => <td key={j}>{val !== null ? String(val) : '-'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : data.audit_logs && data.audit_logs.length > 0 ? (
        <div className="table-responsive bg-white border p-3">
          <table className="table table-striped table-sm">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>User Email</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Entity ID</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {data.audit_logs.map(log => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td>{log.user_email || 'System'}</td>
                  <td>{log.action}</td>
                  <td>{log.entity}</td>
                  <td>{log.entity_id}</td>
                  <td>{new Date(log.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="alert alert-info">Select a report and click Generate to view data.</div>
      )}
    </div>
  )
}

export default AdminReports
