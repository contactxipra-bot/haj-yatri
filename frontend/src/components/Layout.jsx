import { Outlet, Link, useNavigate } from 'react-router-dom';
import { getStoredUser, logoutUser } from '../services/api';

const Layout = () => {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  if (!user) return null;

  const isAdmin = user.role === 'admin';

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand" to={isAdmin ? '/admin' : '/dashboard'}>Haj Yatri</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto">
              {!isAdmin ? (
                <>
                  <li className="nav-item"><Link className="nav-link" to="/dashboard">Dashboard</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/applications">Applications</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/documents">Documents</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/payments">Payments</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/journey">Journey</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/accommodation">Accommodation</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/transport">Transport</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/notifications">Notifications</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/profile">Profile</Link></li>
                </>
              ) : (
                <>
                  <li className="nav-item"><Link className="nav-link" to="/admin">Dashboard</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/applications">Applications</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/documents">Documents</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/payments">Payments</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/reports">Reports</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/audit-logs">Audit Logs</Link></li>
                  <li className="nav-item"><Link className="nav-link" to="/admin/notifications">Notifications</Link></li>
                </>
              )}
            </ul>
            <div className="d-flex align-items-center text-white">
              <span className="me-3">Welcome, {user.name}</span>
              <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      </nav>
      <main className="container mt-4 mb-5">
        <Outlet />
      </main>
    </>
  );
};

export default Layout;

