import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Journey() {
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
      setError('Failed to load journey status')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="container mt-5">Loading...</div>
  if (error) return <div className="container mt-5 alert alert-danger">{error}</div>

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Haj Journey</h2>
      </div>

      {data.needs_attention && data.needs_attention.length > 0 && (
        <div className="alert alert-warning mb-4">
          <h5 className="alert-heading">Action Required!</h5>
          <ul className="mb-0 mt-2">
            {data.needs_attention.map((item, i) => (
              <li key={i} className="mb-2">
                {item.message}{' '}
                {item.action && (
                  <button className="btn btn-sm btn-dark ms-2" onClick={() => navigate(item.action)}>
                    Go To Action
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="row g-4">
        {data.stages.map((stage, i) => {
          let badgeClass = 'bg-secondary'
          if (stage.status === 'completed') badgeClass = 'bg-success'
          if (stage.status === 'current') badgeClass = 'bg-primary'
          
          return (
            <div className="col-md-4" key={i}>
              <div className={`card h-100 border-${stage.status === 'completed' ? 'success' : stage.status === 'current' ? 'primary' : 'secondary'}`}>
                <div className="card-body text-center d-flex flex-column justify-content-center">
                  <h4 className="card-title mb-3">Step {i + 1}</h4>
                  <h5 className="mb-3">{stage.name}</h5>
                  <div>
                    <span className={`badge ${badgeClass} fs-6`}>
                      {stage.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Journey
