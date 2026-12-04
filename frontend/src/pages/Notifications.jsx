import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications')
      setNotifications(response.data.notifications || [])
    } catch (err) {
      setError('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`)
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n))
    } catch (err) {
      alert("Failed to mark as read")
    }
  }

  const markAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id)
      for (const id of unreadIds) {
        await api.post(`/notifications/${id}/read`)
      }
      setNotifications(notifications.map(n => ({ ...n, is_read: true })))
    } catch (err) {
      alert("Failed to mark all as read")
    }
  }

  if (loading) return <div className="container mt-5">Loading...</div>

  return (
    <div className="container mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Notifications</h2>
        <button className="btn btn-outline-secondary btn-sm" onClick={markAllAsRead}>Mark all as read</button>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {notifications.length === 0 ? (
        <div className="alert alert-info">No new notifications. You're all caught up!</div>
      ) : (
        <div className="list-group shadow-sm">
          {notifications.map(n => (
            <div 
              key={n.id} 
              className={`list-group-item list-group-item-action ${!n.is_read ? 'list-group-item-light fw-bold' : ''}`}
              onClick={() => !n.is_read && markAsRead(n.id)}
              style={{ cursor: !n.is_read ? 'pointer' : 'default' }}
            >
              <div className="d-flex w-100 justify-content-between">
                <h5 className="mb-1">
                  {n.is_broadcast && <span className="badge bg-warning text-dark me-2">Broadcast</span>}
                  {n.title}
                </h5>
                <small className="text-muted">{new Date(n.created_at).toLocaleDateString()}</small>
              </div>
              <p className="mb-1 fw-normal">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Notifications
