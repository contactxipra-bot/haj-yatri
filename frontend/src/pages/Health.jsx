import { useState } from 'react'
import api from '../services/api'

function Health() {
  const [status, setStatus] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const checkHealth = async () => {
    setLoading(true)
    setStatus(null)
    setMessage('')
    try {
      const response = await api.get('/health')
      setStatus('Connected')
      setMessage(response.data.message || 'Successfully connected to the backend.')
    } catch (error) {
      setStatus('Disconnected')
      setMessage(error.message || 'Failed to connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mt-5 d-flex justify-content-center">
      <div className="card shadow-sm" style={{ width: '100%', maxWidth: '500px' }}>
        <div className="card-body text-center">
          <h2 className="card-title mb-3">Haj Yatri Portal</h2>
          <h5 className="card-subtitle mb-4 text-muted">System Health Check</h5>
          
          <button 
            className="btn btn-primary mb-4" 
            onClick={checkHealth}
            disabled={loading}
          >
            {loading ? 'Checking...' : 'Check Backend'}
          </button>

          {status && (
            <div className={`alert ${status === 'Connected' ? 'alert-success' : 'alert-danger'}`} role="alert">
              <strong>Backend Status: {status}</strong>
              <p className="mb-0 mt-2">{message}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Health
