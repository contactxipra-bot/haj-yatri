import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Applications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get('/applications')
        setApplications(response.data.applications || [])
      } catch (err) {
        setError('Failed to load applications')
      } finally {
        setLoading(false)
      }
    }
    fetchApplications()
  }, [])

  if (loading) return <div className="container mt-5">Loading...</div>

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Applications</h2>
        <div>
          <Link to="/applications/new" className="btn btn-primary">Create New Application</Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {applications.length === 0 ? (
        <div className="alert alert-info">You have no applications. Create one to get started.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>App No</th>
                <th>Year</th>
                <th>Category</th>
                <th>Embarkation</th>
                <th>Status</th>
                <th>Submitted At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map(app => (
                <tr key={app.id}>
                  <td>{app.application_no || 'N/A'}</td>
                  <td>{app.haj_year}</td>
                  <td>{app.category}</td>
                  <td>{app.embarkation_point}</td>
                  <td>
                    <span className={`badge bg-${app.status === 'draft' ? 'secondary' : 'success'}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>{app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : 'Not submitted'}</td>
                  <td>
                    {app.status === 'draft' ? (
                      <Link to={`/applications/new?id=${app.id}`} className="btn btn-sm btn-outline-primary me-2">Edit Draft</Link>
                    ) : (
                      <>
                        <Link to={`/documents?appId=${app.id}`} className="btn btn-sm btn-outline-info me-2">Documents</Link>
                        <Link to={`/payments?appId=${app.id}`} className="btn btn-sm btn-outline-success">Payments</Link>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Applications
