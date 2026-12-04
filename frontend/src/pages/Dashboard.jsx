import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetchJourney()
  }, [])

  const fetchJourney = async () => {
    try {
      const response = await api.get('/journey')
      setData(response.data)
    } catch (err) {
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="text-center mt-5">Loading Dashboard...</div>
  if (error) return <div className="alert alert-danger mt-4">{error}</div>

  return (
    <div>
      <h2 className="mb-4">Pilgrim Dashboard</h2>

      <div className="card shadow-sm mb-5 border-0">
        <div className="card-body p-4">
          <h4 className="card-title mb-4">Your Haj Journey Progress</h4>
          
          <div className="d-flex justify-content-between position-relative">
            {/* Simple progress line background */}
            <div className="position-absolute top-50 start-0 end-0 bg-light" style={{ height: '4px', transform: 'translateY(-50%)', zIndex: 0 }}></div>
            
            {data.stages.map((stage, i) => {
              let badgeClass = 'bg-secondary'
              if (stage.status === 'completed') badgeClass = 'bg-success'
              if (stage.status === 'current') badgeClass = 'bg-primary'
              
              return (
                <div key={i} className="text-center position-relative" style={{ zIndex: 1, backgroundColor: 'white', padding: '0 10px' }}>
                  <div className={`rounded-circle d-inline-flex align-items-center justify-content-center mb-2 text-white ${badgeClass}`} style={{ width: '40px', height: '40px', fontWeight: 'bold' }}>
                    {i + 1}
                  </div>
                  <div>
                    <strong>{stage.name}</strong><br/>
                    <small className="text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>{stage.status}</small>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white border-bottom-0 pt-4 pb-0">
              <h5 className="mb-0 text-danger">Needs Your Attention</h5>
            </div>
            <div className="card-body">
              {(!data.needs_attention || data.needs_attention.length === 0) ? (
                <div className="alert alert-success bg-transparent border-success text-success">
                  You are all caught up! Wait for the next stage to be unlocked.
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {data.needs_attention.map((item, i) => (
                    <div key={i} className="list-group-item d-flex justify-content-between align-items-center py-3 px-0">
                      <div>
                        <i className="bi bi-exclamation-circle text-warning me-2"></i>
                        {item.message}
                      </div>
                      {item.action && (
                        <button className="btn btn-sm btn-outline-primary rounded-pill px-3" onClick={() => navigate(item.action)}>
                          Take Action
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Show start application button if no application exists */}
              {data.stages[0].status === 'completed' && data.stages[1].status === 'current' && (!data.needs_attention.some(n => n.action?.includes('/applications/new'))) && (
                 <div className="text-center mt-4">
                   <Link to="/applications/new" className="btn btn-primary rounded-pill px-4 py-2">
                     Start Your Haj Application
                   </Link>
                 </div>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card shadow-sm border-0 h-100 bg-light">
            <div className="card-body">
              <h5 className="card-title mb-4">Quick Links</h5>
              <div className="d-grid gap-2">
                <Link to="/profile" className="btn btn-outline-secondary text-start"><i className="bi bi-person me-2"></i> My Profile</Link>
                <Link to="/documents" className="btn btn-outline-secondary text-start"><i className="bi bi-file-earmark-text me-2"></i> Document Vault</Link>
                <Link to="/payments" className="btn btn-outline-secondary text-start"><i className="bi bi-wallet2 me-2"></i> Payment History</Link>
                <Link to="/notifications" className="btn btn-outline-secondary text-start"><i className="bi bi-bell me-2"></i> Announcements</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
