import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    try {
      await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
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
            Begin Your{' '}
            <span style={{ color: 'var(--hy-brass-lite)' }}>Pilgrimage</span>{' '}
            Application.
          </h1>
          <p className="mt-3 mb-0" style={{ color: '#b4aaa0', maxWidth: '38ch' }}>
            Create your pilgrim account to complete your profile, submit your Haj application,
            upload required documents, and track approvals step by step.
          </p>
          <div className="hy-gold-rule" />
          <div className="d-grid gap-2 small" style={{ color: '#c9c0b5' }}>
            <div><i className="bi bi-check2-circle me-2" style={{ color: 'var(--hy-brass-lite)' }} />Instant profile initialization</div>
            <div><i className="bi bi-check2-circle me-2" style={{ color: 'var(--hy-brass-lite)' }} />Real-time document & payment status</div>
            <div><i className="bi bi-check2-circle me-2" style={{ color: 'var(--hy-brass-lite)' }} />Flight & accommodation notifications</div>
          </div>
        </div>

        <div className="small" style={{ color: '#8a8076' }}>
          Already registered?{' '}
          <Link to="/login" className="text-decoration-none" style={{ color: 'var(--hy-brass-lite)' }}>
            Sign In &rarr;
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

          <h2 className="fw-bold mb-1">Register as Pilgrim</h2>
          <p className="text-muted mb-4">Fill in your details to create your Haj Yatri account.</p>

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2">
              <i className="bi bi-exclamation-triangle-fill" />
              <span>{error}</span>
            </div>
          )}

          <div className="card">
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Rahul Patel"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Phone number (10 digits)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    minLength={10}
                    maxLength={10}
                  />
                </div>

                <div className="row mb-3 g-2">
                  <div className="col-md-6">
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="Min 8 chars"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      minLength={8}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Confirm Password</label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="Repeat password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      required
                      minLength={8}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold"
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Create Pilgrim Account'}
                </button>
              </form>

              <div className="mt-3 text-center small">
                <span className="text-muted">Already have an account? </span>
                <Link to="/login" className="fw-semibold text-decoration-none" style={{ color: 'var(--hy-green)' }}>
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Register;
