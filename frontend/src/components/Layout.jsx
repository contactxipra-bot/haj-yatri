import { useState } from 'react';
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { getStoredUser, logoutUser } from '../services/api';

const PAGE_META = {
  '/dashboard': { crumb: 'Pilgrim Portal', title: 'Dashboard' },
  '/applications': { crumb: 'Pilgrim Portal', title: 'My Applications' },
  '/applications/new': { crumb: 'Pilgrim Portal', title: 'New Application' },
  '/documents': { crumb: 'Pilgrim Portal', title: 'Document Vault' },
  '/payments': { crumb: 'Pilgrim Portal', title: 'Payments & Receipts' },
  '/journey': { crumb: 'Pilgrim Portal', title: '6-Stage Haj Journey' },
  '/accommodation': { crumb: 'Travel & Stay', title: 'Accommodation' },
  '/transport': { crumb: 'Travel & Stay', title: 'Transport Allocation' },
  '/notifications': { crumb: 'Updates', title: 'Notifications' },
  '/profile': { crumb: 'Account', title: 'Pilgrim Profile' },
  '/admin': { crumb: 'Haj Committee Admin', title: 'Executive Overview' },
  '/admin/applications': { crumb: 'Haj Committee Admin', title: 'Applications Queue' },
  '/admin/documents': { crumb: 'Haj Committee Admin', title: 'Document Verification' },
  '/admin/payments': { crumb: 'Haj Committee Admin', title: 'Payment Confirmation' },
  '/admin/reports': { crumb: 'Haj Committee Admin', title: 'Reports & Exports' },
  '/admin/audit-logs': { crumb: 'Governance', title: 'Audit Logs' },
  '/admin/notifications': { crumb: 'Communications', title: 'Broadcast Notifications' },
};

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'HY';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = getStoredUser();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  if (!user) return null;

  const isAdmin = user.role === 'admin';
  const meta =
    PAGE_META[location.pathname] ||
    (location.pathname.startsWith('/admin/applications/')
      ? { crumb: 'Haj Committee Admin', title: 'Application Details' }
      : { crumb: isAdmin ? 'Admin Console' : 'Pilgrim Portal', title: 'Haj Yatri Portal' });

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="hy-shell">
      <div
        className={`hy-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`hy-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Link to="/" className="hy-side-brand" onClick={closeSidebar}>
          <svg width="30" height="30" style={{ fill: 'var(--hy-brass-lite)', flexShrink: 0 }}>
            <use href="#star8" />
          </svg>
          <div>
            <b>Haj Yatri</b>
            <small>{isAdmin ? 'Admin Console' : 'Pilgrim Portal'}</small>
          </div>
        </Link>

        {!isAdmin ? (
          <>
            <div className="hy-nav-label">Journey & Filing</div>
            <NavLink className="hy-nav-link" to="/dashboard" onClick={closeSidebar}>
              <i className="bi bi-grid-1x2" /> Dashboard
            </NavLink>
            <NavLink className="hy-nav-link" to="/journey" onClick={closeSidebar}>
              <i className="bi bi-signpost-split" /> Haj Journey
            </NavLink>
            <NavLink className="hy-nav-link" to="/applications" onClick={closeSidebar}>
              <i className="bi bi-file-earmark-text" /> Applications
            </NavLink>
            <NavLink className="hy-nav-link" to="/documents" onClick={closeSidebar}>
              <i className="bi bi-folder2-open" /> Documents
            </NavLink>
            <NavLink className="hy-nav-link" to="/payments" onClick={closeSidebar}>
              <i className="bi bi-credit-card" /> Payments
            </NavLink>

            <div className="hy-nav-label">Travel & Profile</div>
            <NavLink className="hy-nav-link" to="/accommodation" onClick={closeSidebar}>
              <i className="bi bi-building" /> Accommodation
            </NavLink>
            <NavLink className="hy-nav-link" to="/transport" onClick={closeSidebar}>
              <i className="bi bi-airplane" /> Transport
            </NavLink>
            <NavLink className="hy-nav-link" to="/notifications" onClick={closeSidebar}>
              <i className="bi bi-bell" /> Notifications
            </NavLink>
            <NavLink className="hy-nav-link" to="/profile" onClick={closeSidebar}>
              <i className="bi bi-person-badge" /> Profile
            </NavLink>
          </>
        ) : (
          <>
            <div className="hy-nav-label">Operations</div>
            <NavLink className="hy-nav-link" to="/admin" end onClick={closeSidebar}>
              <i className="bi bi-speedometer2" /> Dashboard
            </NavLink>
            <NavLink className="hy-nav-link" to="/admin/applications" onClick={closeSidebar}>
              <i className="bi bi-files" /> Applications
            </NavLink>
            <NavLink className="hy-nav-link" to="/admin/documents" onClick={closeSidebar}>
              <i className="bi bi-file-earmark-check" /> Documents
            </NavLink>
            <NavLink className="hy-nav-link" to="/admin/payments" onClick={closeSidebar}>
              <i className="bi bi-cash-stack" /> Payments
            </NavLink>

            <div className="hy-nav-label">Insights & Alerts</div>
            <NavLink className="hy-nav-link" to="/admin/reports" onClick={closeSidebar}>
              <i className="bi bi-bar-chart-line" /> Reports
            </NavLink>
            <NavLink className="hy-nav-link" to="/admin/audit-logs" onClick={closeSidebar}>
              <i className="bi bi-journal-text" /> Audit Logs
            </NavLink>
            <NavLink className="hy-nav-link" to="/admin/notifications" onClick={closeSidebar}>
              <i className="bi bi-megaphone" /> Notifications
            </NavLink>
          </>
        )}

        <div className="hy-side-foot">
          <div className="hy-side-user">
            <div className="hy-avatar">{getInitials(user.name)}</div>
            <div className="min-w-0">
              <b className="text-truncate">{user.name}</b>
              <small>{user.role}</small>
            </div>
          </div>
          <button
            className="btn btn-sm btn-outline-light w-100 mt-2 d-flex align-items-center justify-content-center gap-2"
            style={{ borderColor: 'rgba(217,188,138,0.28)', color: '#d9bc8a' }}
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right" /> Sign Out
          </button>
        </div>
      </aside>

      <div className="hy-main">
        <header className="hy-topbar">
          <button
            type="button"
            className="hy-burger"
            aria-label="Toggle navigation"
            onClick={() => setSidebarOpen((prev) => !prev)}
          >
            <i className="bi bi-list fs-5" />
          </button>

          <div>
            <span className="hy-topbar-crumb">{meta.crumb}</span>
            <h2 className="hy-topbar-title">{meta.title}</h2>
          </div>

          <div className="ms-auto d-flex align-items-center gap-2">
            <Link
              to="/health"
              className="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-activity text-success" /> System Health
            </Link>
            <span
              className="badge rounded-pill px-3 py-2"
              style={{
                background: isAdmin ? 'var(--hy-kiswa)' : 'var(--hy-green-lite)',
                color: isAdmin ? 'var(--hy-brass-lite)' : 'var(--hy-green)',
              }}
            >
              {isAdmin ? 'Admin' : 'Pilgrim'}
            </span>
          </div>
        </header>

        <main className="hy-view">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
