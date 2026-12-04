import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function AdminNotifications() {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleBroadcast = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      await api.post('/notifications/broadcast', { title, message })
      setSuccess('Broadcast sent successfully to all users!')
      setTitle('')
      setMessage('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send broadcast')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Global Announcements</h2>
      </div>

      <div className="card shadow-sm border-warning">
        <div className="card-header bg-warning text-dark fw-bold">
          Send Global Announcement
        </div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          
          <form onSubmit={handleBroadcast}>
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input type="text" className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Important Haj Announcement" />
            </div>
            <div className="mb-3">
              <label className="form-label">Message Content</label>
              <textarea className="form-control" rows="4" value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="Message to be broadcast to all pilgrims..."></textarea>
            </div>
            <button type="submit" className="btn btn-warning" disabled={loading}>
              {loading ? 'Sending...' : 'Send Broadcast Notification'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AdminNotifications
