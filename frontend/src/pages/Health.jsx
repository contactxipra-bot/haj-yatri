import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Health() {
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState('');
  const [latencyMs, setLatencyMs] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkHealth = async () => {
    setLoading(true);
    setStatus(null);
    setMessage('');
    setLatencyMs(null);
    const started = performance.now();
    try {
      const response = await api.get('/health');
      setLatencyMs(Math.round(performance.now() - started));
      setStatus('Connected');
      setMessage(response.data.message || 'Successfully connected to the backend.');
    } catch (error) {
      setLatencyMs(Math.round(performance.now() - started));
      setStatus('Disconnected');
      setMessage(error.response?.data?.message || error.message || 'Failed to connect to the backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: 'var(--hy-paper)' }}>
      <nav className="hy-landing-nav py-3">
        <div className="container d-flex align-items-center justify-content-between">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <svg width="26" height="26" style={{ fill: 'var(--hy-brass)' }}>
              <use href="#star8" />
            </svg>
            <span className="hy-display fw-bold fs-5">Haj Yatri Portal</span>
          </Link>
          <div className="d-flex gap-2">
            <Link to="/" className="btn btn-sm btn-outline-secondary">Home</Link>
            <Link to="/login" className="btn btn-sm btn-primary">Sign In</Link>
          </div>
        </div>
      </nav>

      <div className="container my-auto py-5 d-flex justify-content-center">
        <div className="card" style={{ width: '100%', maxWidth: '540px' }}>
          <div className="card-header d-flex align-items-center justify-content-between">
            <span>
              <i className="bi bi-heart-pulse me-2 text-success" />
              System Health Diagnostics
            </span>
            <span className="hy-mono small text-muted">GET /api/health</span>
          </div>
          <div className="card-body p-4 text-center">
            <div
              className="mx-auto mb-3 d-grid place-items-center rounded-circle"
              style={{
                width: '64px',
                height: '64px',
                background: 'var(--hy-sand)',
                color: 'var(--hy-green)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <i className="bi bi-hdd-network fs-3" />
            </div>

            <h3 className="fw-bold mb-2">Backend Connectivity</h3>
            <p className="text-muted small mb-4">
              Verify that the Flask serverless API and database initialization respond cleanly.
            </p>

            <button
              className="btn btn-primary px-4 py-2 mb-4"
              onClick={checkHealth}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Checking...
                </>
              ) : (
                <>
                  <i className="bi bi-play-circle me-2" />
                  Check Backend
                </>
              )}
            </button>

            {status && (
              <div
                className={`alert ${status === 'Connected' ? 'alert-success' : 'alert-danger'} text-start mb-0`}
                role="alert"
              >
                <div className="d-flex align-items-center justify-content-between">
                  <strong>
                    <i className={`bi ${status === 'Connected' ? 'bi-check-circle-fill' : 'bi-x-circle-fill'} me-2`} />
                    Backend Status: {status}
                  </strong>
                  {latencyMs !== null && (
                    <span className="hy-mono small">{latencyMs} ms</span>
                  )}
                </div>
                <p className="mb-0 mt-2 small">{message}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Health;
