import { logoutUser } from '../services/api'
import { useNavigate, Link } from 'react-router-dom'

function Admin() {
  const navigate = useNavigate()
  
  const handleLogout = () => {
    logoutUser()
    navigate('/login')
  }

  return (
    <div className="container mt-5 text-center">
      <h2>Admin Dashboard</h2>
      <p className="lead text-danger">The actual full dashboard is coming in a later implementation phase.</p>
      
      <div className="mt-4 mb-4 d-flex justify-content-center gap-3">
        <Link to="/admin/documents" className="btn btn-primary">Document Review</Link>
        <Link to="/admin/payments" className="btn btn-info text-white">Payment Confirmation</Link>
      </div>

      <button onClick={handleLogout} className="btn btn-danger mt-3">Logout</button>
    </div>
  )
}

export default Admin
