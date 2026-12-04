import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/dashboard/stats')
      setStats(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="container mt-5">Loading...</div>

  return (
    <div className="container mt-4 mb-5">
      <h2 className="mb-4">Admin Dashboard</h2>

      {stats && (
        <div className="row g-4">
          <div className="col-md-3">
            <div className="card text-center bg-primary text-white h-100">
              <div className="card-body">
                <h3>{stats.total_applications}</h3>
                <p>Total Applications</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center bg-warning text-dark h-100">
              <div className="card-body">
                <h3>{stats.under_review}</h3>
                <p>Under Review</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center bg-success text-white h-100">
              <div className="card-body">
                <h3>{stats.approved}</h3>
                <p>Approved</p>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center bg-danger text-white h-100">
              <div className="card-body">
                <h3>{stats.rejected}</h3>
                <p>Rejected</p>
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card">
              <div className="card-header bg-light">Payments</div>
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between"><span>Pending</span> <strong>{stats.pending_payments}</strong></li>
                <li className="list-group-item d-flex justify-content-between"><span>Paid</span> <strong className="text-success">{stats.paid_payments}</strong></li>
              </ul>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card">
              <div className="card-header bg-light">Documents</div>
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between"><span>Pending</span> <strong>{stats.pending_documents}</strong></li>
                <li className="list-group-item d-flex justify-content-between"><span>Verified</span> <strong className="text-success">{stats.verified_documents}</strong></li>
                <li className="list-group-item d-flex justify-content-between"><span>Rejected</span> <strong className="text-danger">{stats.rejected_documents}</strong></li>
              </ul>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card">
              <div className="card-header bg-light">Application Queue</div>
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between"><span>Drafts</span> <strong>{stats.draft}</strong></li>
                <li className="list-group-item d-flex justify-content-between"><span>Submitted (Awaiting Review)</span> <strong className="text-primary">{stats.submitted}</strong></li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
