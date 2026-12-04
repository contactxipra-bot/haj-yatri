import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard/stats');
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-success mb-2" />
        <div className="text-muted small">Loading committee overview...</div>
      </div>
    );
  }

  return (
    <div>
      {stats && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <div className="hy-stat-card">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="hy-stat-label">Total Applications</span>
                  <i className="bi bi-files" style={{ color: 'var(--hy-brass)' }} />
                </div>
                <div className="hy-stat-val">{stats.total_applications}</div>
                <small className="text-muted">All submitted & draft records</small>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="hy-stat-card">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="hy-stat-label">Under Review</span>
                  <i className="bi bi-hourglass-split text-warning" />
                </div>
                <div className="hy-stat-val" style={{ color: 'var(--hy-amber)' }}>
                  {stats.under_review}
                </div>
                <small className="text-muted">Awaiting committee decision</small>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="hy-stat-card">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="hy-stat-label">Approved</span>
                  <i className="bi bi-check-circle-fill text-success" />
                </div>
                <div className="hy-stat-val" style={{ color: 'var(--hy-ok)' }}>
                  {stats.approved}
                </div>
                <small className="text-muted">Cleared for travel allocation</small>
              </div>
            </div>

            <div className="col-sm-6 col-xl-3">
              <div className="hy-stat-card">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="hy-stat-label">Rejected</span>
                  <i className="bi bi-x-circle-fill text-danger" />
                </div>
                <div className="hy-stat-val" style={{ color: 'var(--hy-red)' }}>
                  {stats.rejected}
                </div>
                <small className="text-muted">Returned with remarks</small>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-md-4">
              <div className="card h-100">
                <div className="card-header d-flex align-items-center justify-content-between">
                  <span><i className="bi bi-cash-stack me-2" />Payments</span>
                  <Link to="/admin/payments" className="btn btn-sm btn-outline-secondary">Manage</Link>
                </div>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item d-flex justify-content-between py-3">
                    <span>Pending Confirmation</span>
                    <strong className="hy-mono">{stats.pending_payments}</strong>
                  </li>
                  <li className="list-group-item d-flex justify-content-between py-3">
                    <span>Paid & Receipted</span>
                    <strong className="hy-mono text-success">{stats.paid_payments}</strong>
                  </li>
                </ul>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card h-100">
                <div className="card-header d-flex align-items-center justify-content-between">
                  <span><i className="bi bi-file-earmark-check me-2" />Documents</span>
                  <Link to="/admin/documents" className="btn btn-sm btn-outline-secondary">Review</Link>
                </div>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item d-flex justify-content-between py-3">
                    <span>Pending Review</span>
                    <strong className="hy-mono">{stats.pending_documents}</strong>
                  </li>
                  <li className="list-group-item d-flex justify-content-between py-3">
                    <span>Verified</span>
                    <strong className="hy-mono text-success">{stats.verified_documents}</strong>
                  </li>
                  <li className="list-group-item d-flex justify-content-between py-3">
                    <span>Rejected</span>
                    <strong className="hy-mono text-danger">{stats.rejected_documents}</strong>
                  </li>
                </ul>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card h-100">
                <div className="card-header d-flex align-items-center justify-content-between">
                  <span><i className="bi bi-inbox me-2" />Application Queue</span>
                  <Link to="/admin/applications" className="btn btn-sm btn-outline-secondary">Open Queue</Link>
                </div>
                <ul className="list-group list-group-flush">
                  <li className="list-group-item d-flex justify-content-between py-3">
                    <span>Drafts</span>
                    <strong className="hy-mono">{stats.draft}</strong>
                  </li>
                  <li className="list-group-item d-flex justify-content-between py-3">
                    <span>Submitted (Awaiting Review)</span>
                    <strong className="hy-mono text-primary">{stats.submitted}</strong>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <i className="bi bi-lightning-charge me-2" style={{ color: 'var(--hy-brass)' }} />
              Committee Shortcuts
            </div>
            <div className="card-body d-flex flex-wrap gap-2">
              <Link to="/admin/applications" className="btn btn-primary">
                <i className="bi bi-files me-2" /> Review Applications
              </Link>
              <Link to="/admin/reports" className="btn btn-outline-secondary">
                <i className="bi bi-bar-chart-line me-2" /> View Reports
              </Link>
              <Link to="/admin/audit-logs" className="btn btn-outline-secondary">
                <i className="bi bi-journal-text me-2" /> Audit Logs
              </Link>
              <Link to="/admin/notifications" className="btn btn-outline-secondary">
                <i className="bi bi-megaphone me-2" /> Send Broadcast
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
