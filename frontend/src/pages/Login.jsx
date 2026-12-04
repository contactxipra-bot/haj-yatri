import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('haj_access_token', response.data.access_token);
      localStorage.setItem('haj_user', JSON.stringify(response.data.user));

      if (response.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = (role) => {
    setEmail(role === 'admin' ? 'admin@hajportal.local' : 'rahul@hajportal.local');
    setPassword(role === 'admin' ? 'Admin@123' : 'Pilgrim@123');
  };

  return (
    <div className="hy-auth-split">
      <section className="hy-auth-art">
        <div>
          <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none">
            <svg width="30" height="30" style={{ fill: 'var(--hy-brass-lite)' }}>
              <use href="#star8" />
            </svg>
            <span className="hy-display fw-bold fs-5 text-white">Haj Yatri Portal</span>
          </Link>
        </div>

        <div className="my-auto py-5">
          <h1 className="display-5 fw-bold text-white" style={{ maxWidth: '12ch', lineHeight: 1.08 }}>
            Guidance for Every{' '}
            <span style={{ color: 'var(--hy-brass-lite)' }}>Milestone.</span>
          </h1>
          <p className="mt-3 mb-0" style={{ color: '#b4aaa0', maxWidth: '38ch' }}>
            Sign in as a Pilgrim to manage your profile, documents, and travel allocation,
            or as a Haj Committee Admin to review and approve applications.
          </p>
          <div className="hy-gold-rule" />
          <div className="d-flex gap-4 flex-wrap">
            <div>
              <div className="hy-mono fs-4" style={{ color: 'var(--hy-brass-lite)' }}>6</div>
              <small className="text-uppercase" style={{ color: '#8a8076', fontSize: '11px', letterSpacing: '0.08em' }}>Journey Stages</small>
            </div>
            <div>
              <div className="hy-mono fs-4" style={{ color: 'var(--hy-brass-lite)' }}>JWT</div>
              <small className="text-uppercase" style={{ color: '#8a8076', fontSize: '11px', letterSpacing: '0.08em' }}>Role Auth</small>
            </div>
            <div>
              <div className="hy-mono fs-4" style={{ color: 'var(--hy-brass-lite)' }}>24/7</div>
              <small className="text-uppercase" style={{ color: '#8a8076', fontSize: '11px', letterSpacing: '0.08em' }}>Status Tracking</small>
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between small" style={{ color: '#8a8076' }}>
          <span>Haj Operations Management</span>
          <Link to="/health" className="text-decoration-none" style={{ color: 'var(--hy-brass-lite)' }}>
            System Health &rarr;
          </Link>
        </div>
      </section>

      <section className="hy-auth-form-wrap">
        <div className="hy-auth-box">
          <div className="d-lg-none mb-4">
            <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none">
              <svg width="26" height="26" style={{ fill: 'var(--hy-brass)' }}>
                <use href="#star8" />
              </svg>
              <span className="hy-display fw-bold fs-5">Haj Yatri Portal</span>
            </Link>
          </div>

          <h2 className="fw-bold mb-1">Welcome back</h2>
          <p className="text-muted mb-4">Enter your credentials or choose a quick demo role below.</p>

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2">
              <i className="bi bi-exclamation-triangle-fill" />
              <span>{error}</span>
            </div>
          )}

          <div className="card mb-4">
            <div className="card-body p-4">
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label">Email address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold"
                  disabled={loading}
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </form>

              <div className="mt-3 text-center small">
                <span className="text-muted">New pilgrim? </span>
                <Link to="/register" className="fw-semibold text-decoration-none" style={{ color: 'var(--hy-green)' }}>
                  Create an account
                </Link>
              </div>
            </div>
          </div>

          <div>
            <div className="hy-mono small text-uppercase text-muted mb-2" style={{ fontSize: '11px', letterSpacing: '0.08em' }}>
              Quick Demo Credentials
            </div>
            <div className="d-grid gap-2">
              <button
                className="hy-role-btn"
                type="button"
                onClick={() => demoLogin('pilgrim')}
              >
                <div className="hy-role-ic">
                  <i className="bi bi-person" />
                </div>
                <div>
                  <strong className="d-block" style={{ fontSize: '14px' }}>Pilgrim Demo Account</strong>
                  <small className="text-muted hy-mono">rahul@hajportal.local</small>
                </div>
                <i className="bi bi-arrow-right ms-auto text-muted" />
              </button>

              <button
                className="hy-role-btn"
                type="button"
                onClick={() => demoLogin('admin')}
              >
                <div className="hy-role-ic" style={{ background: 'var(--hy-kiswa)', color: 'var(--hy-brass-lite)' }}>
                  <i className="bi bi-shield-check" />
                </div>
                <div>
                  <strong className="d-block" style={{ fontSize: '14px' }}>Admin Committee Account</strong>
                  <small className="text-muted hy-mono">admin@hajportal.local</small>
                </div>
                <i className="bi bi-arrow-right ms-auto text-muted" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Login;
