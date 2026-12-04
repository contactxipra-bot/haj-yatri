import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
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
    }
  };

  const demoLogin = (role) => {
    setEmail(role === 'admin' ? 'admin@hajportal.local' : 'rahul@hajportal.local');
    setPassword(role === 'admin' ? 'Admin@123' : 'Pilgrim@123');
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h4 className="mb-0">Sign In to Haj Yatri Portal</h4>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-danger">{error}</div>}
              
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label">Email address</label>
                  <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>
                <button type="submit" className="btn btn-primary w-100">Sign In</button>
              </form>

              <div className="mt-3 text-center">
                <Link to="/register">Don't have an account? Register as Pilgrim</Link>
              </div>

              <hr className="mt-4 mb-4" />
              <div className="text-center">
                <p className="text-muted small mb-2">Quick Demo Login:</p>
                <div className="d-flex justify-content-center gap-2">
                  <button className="btn btn-outline-secondary btn-sm" type="button" onClick={() => demoLogin('pilgrim')}>
                    Pilgrim (rahul@hajportal.local)
                  </button>
                  <button className="btn btn-outline-success btn-sm" type="button" onClick={() => demoLogin('admin')}>
                    Admin (admin@hajportal.local)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

