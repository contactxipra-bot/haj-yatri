import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJourney = async () => {
      try {
        const response = await api.get('/journey');
        setData(response.data);
      } catch (err) {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchJourney();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-success mb-2" />
        <div className="text-muted small">Loading your Haj journey...</div>
      </div>
    );
  }
  if (error) return <div className="alert alert-danger">{error}</div>;

  const stages = data?.stages || [];
  const completedCount = stages.filter((s) => s.status === 'completed').length;
  const currentStage = stages.find((s) => s.status === 'current');
  const progressPct = stages.length > 1 ? Math.round((completedCount / (stages.length - 1)) * 86) : 0;
  const needsAttention = data?.needs_attention || [];

  return (
    <div>
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-4">
          <div className="hy-stat-card">
            <span className="hy-stat-label">Journey Progress</span>
            <div className="hy-stat-val">
              {completedCount}/{stages.length}
            </div>
            <small className="text-muted">Stages completed</small>
          </div>
        </div>
        <div className="col-sm-6 col-lg-4">
          <div className="hy-stat-card">
            <span className="hy-stat-label">Current Milestone</span>
            <div className="hy-display fw-bold fs-4 mt-2 mb-1" style={{ color: 'var(--hy-green)' }}>
              {currentStage ? currentStage.name : 'All Stages Complete'}
            </div>
            <small className="text-muted">Active stage in progress</small>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="hy-stat-card">
            <span className="hy-stat-label">Pending Actions</span>
            <div className="hy-stat-val" style={{ color: needsAttention.length > 0 ? 'var(--hy-amber)' : 'var(--hy-ok)' }}>
              {needsAttention.length}
            </div>
            <small className="text-muted">
              {needsAttention.length > 0 ? 'Items awaiting your action' : 'Everything is up to date'}
            </small>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header d-flex align-items-center justify-content-between">
          <span>
            <i className="bi bi-signpost-split me-2" style={{ color: 'var(--hy-brass)' }} />
            Your Haj Journey Progress
          </span>
          <Link to="/journey" className="btn btn-sm btn-outline-secondary">
            Full View <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>
        <div className="hy-rail">
          <div className="hy-rail-track">
            <div className="hy-rail-fill" style={{ width: `${Math.min(progressPct, 86)}%` }} />
            {stages.map((stage, i) => {
              const cls =
                stage.status === 'completed'
                  ? 'done'
                  : stage.status === 'current'
                    ? 'now'
                    : 'todo';
              return (
                <div key={i} className={`hy-step ${cls}`}>
                  <div className="hy-step-node">
                    <svg>
                      <use href="#star8" />
                    </svg>
                  </div>
                  <b>{stage.name}</b>
                  <small>{stage.status}</small>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card h-100">
            <div className="card-header d-flex align-items-center justify-content-between">
              <span className="text-danger">
                <i className="bi bi-exclamation-circle me-2" />
                Needs Your Attention
              </span>
              <span className="badge rounded-pill" style={{ background: 'var(--hy-sand)', color: 'var(--hy-ink)' }}>
                {needsAttention.length} items
              </span>
            </div>
            <div className="card-body">
              {needsAttention.length === 0 ? (
                <div className="alert alert-success mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-check-circle-fill" />
                  <span>You are all caught up! Wait for the next stage to be unlocked.</span>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {needsAttention.map((item, i) => (
                    <div
                      key={i}
                      className="list-group-item d-flex justify-content-between align-items-center gap-3 py-3 px-0"
                    >
                      <div className="d-flex align-items-start gap-2">
                        <i className="bi bi-exclamation-circle-fill text-warning mt-1" />
                        <span>{item.message}</span>
                      </div>
                      {item.action && (
                        <button
                          className="btn btn-sm btn-primary flex-shrink-0"
                          onClick={() => navigate(item.action)}
                        >
                          Take Action <i className="bi bi-arrow-right ms-1" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {stages.length > 1 &&
                stages[0].status === 'completed' &&
                stages[1].status === 'current' &&
                !needsAttention.some((n) => n.action?.includes('/applications/new')) && (
                  <div className="text-center mt-4">
                    <Link to="/applications/new" className="btn btn-primary px-4 py-2">
                      <i className="bi bi-plus-circle me-2" />
                      Start Your Haj Application
                    </Link>
                  </div>
                )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-header">
              <i className="bi bi-lightning-charge me-2" style={{ color: 'var(--hy-brass)' }} />
              Quick Links
            </div>
            <div className="card-body d-grid gap-2 align-content-start">
              <Link to="/profile" className="btn btn-outline-secondary text-start d-flex align-items-center gap-2">
                <i className="bi bi-person" /> My Profile
              </Link>
              <Link to="/applications" className="btn btn-outline-secondary text-start d-flex align-items-center gap-2">
                <i className="bi bi-file-earmark-text" /> Applications
              </Link>
              <Link to="/documents" className="btn btn-outline-secondary text-start d-flex align-items-center gap-2">
                <i className="bi bi-folder2-open" /> Document Vault
              </Link>
              <Link to="/payments" className="btn btn-outline-secondary text-start d-flex align-items-center gap-2">
                <i className="bi bi-wallet2" /> Payment History
              </Link>
              <Link to="/notifications" className="btn btn-outline-secondary text-start d-flex align-items-center gap-2">
                <i className="bi bi-bell" /> Announcements
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
