import { Link } from 'react-router-dom';
import { getStoredUser, isAuthenticated } from '../services/api';

const STAGES = [
  { num: '01', title: 'Pilgrim Profile', desc: 'Complete passport, Aadhaar, and emergency contact details.' },
  { num: '02', title: 'Haj Application', desc: 'Select Haj year, accommodation category, and embarkation point.' },
  { num: '03', title: 'Document Vault', desc: 'Upload passport, Aadhaar, photo, and medical certificate.' },
  { num: '04', title: 'Fee Recording', desc: 'Submit offline NEFT, DD, Cheque, or Cash payment reference.' },
  { num: '05', title: 'Committee Review', desc: 'Admin verifies every document, payment, and application.' },
  { num: '06', title: 'Travel Allocation', desc: 'Receive confirmed Makkah/Madinah stay and flight/bus details.' },
];

function Home() {
  const authed = isAuthenticated();
  const user = getStoredUser();
  const portalPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <div className="hy-landing">
      <nav className="hy-landing-nav py-3">
        <div className="container d-flex align-items-center justify-content-between gap-3">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <svg width="28" height="28" style={{ fill: 'var(--hy-brass)' }}>
              <use href="#star8" />
            </svg>
            <div>
              <span className="hy-display fw-bold fs-5 d-block" style={{ lineHeight: 1.1 }}>
                Haj Yatri Portal
              </span>
              <small className="text-muted" style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Pilgrimage Operations Suite
              </small>
            </div>
          </Link>

          <div className="d-flex align-items-center gap-2">
            <Link to="/health" className="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1">
              <i className="bi bi-activity text-success" /> System Health
            </Link>
            {authed ? (
              <Link to={portalPath} className="btn btn-sm btn-primary px-3">
                Open Portal <i className="bi bi-arrow-right ms-1" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-sm btn-outline-secondary px-3">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-sm btn-primary px-3">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="hy-hero py-5">
        <div className="container hy-hero-inner py-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="hy-pill-tag mb-3">
                <i className="bi bi-stars" /> 6-Stage Pilgrim Journey Management
              </span>
              <h1 className="display-4 fw-bold text-white mt-2 mb-3" style={{ lineHeight: 1.08 }}>
                Your Sacred Journey,{' '}
                <span style={{ color: 'var(--hy-brass-lite)' }}>Guided With Clarity.</span>
              </h1>
              <p className="lead mb-4" style={{ color: '#c4bab0', maxWidth: '52ch' }}>
                A unified portal for Haj pilgrims and committee administrators—track applications,
                verify documents, confirm payment receipts, and view travel allocations in one place.
              </p>

              <div className="d-flex flex-wrap gap-2">
                {authed ? (
                  <Link to={portalPath} className="btn btn-lg px-4" style={{ background: 'var(--hy-brass)', color: 'var(--hy-kiswa)', fontWeight: 600 }}>
                    Go to Dashboard <i className="bi bi-arrow-right ms-2" />
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="btn btn-lg px-4" style={{ background: 'var(--hy-brass)', color: 'var(--hy-kiswa)', fontWeight: 600 }}>
                      <i className="bi bi-box-arrow-in-right me-2" /> Sign In to Portal
                    </Link>
                    <Link to="/register" className="btn btn-lg btn-outline-light px-4">
                      Register as Pilgrim
                    </Link>
                  </>
                )}
                <Link to="/health" className="btn btn-lg btn-outline-light px-3" style={{ borderColor: 'rgba(217,188,138,0.35)', color: 'var(--hy-brass-lite)' }}>
                  <i className="bi bi-heart-pulse me-1" /> Health
                </Link>
              </div>

              <div className="hy-gold-rule" />

              <div className="row g-3">
                <div className="col-4">
                  <div className="hy-mono fs-4 fw-semibold" style={{ color: 'var(--hy-brass-lite)' }}>6 Stages</div>
                  <small className="text-uppercase" style={{ color: '#8f867d', letterSpacing: '0.08em' }}>End-to-End Flow</small>
                </div>
                <div className="col-4">
                  <div className="hy-mono fs-4 fw-semibold" style={{ color: 'var(--hy-brass-lite)' }}>4 Docs</div>
                  <small className="text-uppercase" style={{ color: '#8f867d', letterSpacing: '0.08em' }}>Verified Vault</small>
                </div>
                <div className="col-4">
                  <div className="hy-mono fs-4 fw-semibold" style={{ color: 'var(--hy-brass-lite)' }}>2 Roles</div>
                  <small className="text-uppercase" style={{ color: '#8f867d', letterSpacing: '0.08em' }}>Pilgrim & Admin</small>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="hy-hero-card">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="hy-mono small text-uppercase" style={{ color: 'var(--hy-brass-lite)', letterSpacing: '0.1em' }}>
                    Live Portal Preview
                  </span>
                  <span className="badge rounded-pill" style={{ background: 'rgba(44,107,82,0.35)', color: '#9ee0c2' }}>
                    Demo Ready
                  </span>
                </div>

                <div className="d-grid gap-2">
                  {[
                    { icon: 'bi-person-check', label: 'Profile & Passport Verification', status: 'Completed' },
                    { icon: 'bi-file-earmark-check', label: 'Document Vault (4 Required)', status: 'Verified' },
                    { icon: 'bi-receipt', label: 'Offline Payment Receipt Audit', status: 'Confirmed' },
                    { icon: 'bi-airplane-engines', label: 'Accommodation & Flight PNR', status: 'Allocated' },
                  ].map((row, idx) => (
                    <div
                      key={idx}
                      className="d-flex align-items-center justify-content-between p-3 rounded-3"
                      style={{ background: 'rgba(20,17,15,0.55)', border: '1px solid rgba(217,188,138,0.16)' }}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <i className={`bi ${row.icon}`} style={{ color: 'var(--hy-brass-lite)', fontSize: '18px' }} />
                        <span className="small text-white">{row.label}</span>
                      </div>
                      <span className="hy-mono" style={{ fontSize: '11px', color: '#9ee0c2' }}>
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 d-flex align-items-center justify-content-between" style={{ borderTop: '1px solid rgba(217,188,138,0.18)' }}>
                  <small style={{ color: '#b7ada2' }}>Instant Demo Login available on Sign In</small>
                  <Link to="/login" className="text-decoration-none fw-semibold small" style={{ color: 'var(--hy-brass-lite)' }}>
                    Try Now <i className="bi bi-chevron-right" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container py-2">
          <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
            <div>
              <span className="hy-mono small text-uppercase" style={{ color: 'var(--hy-brass)', letterSpacing: '0.12em' }}>
                Structured Workflow
              </span>
              <h2 className="fw-bold mt-1 mb-0">6-Stage Haj Operations Pipeline</h2>
            </div>
            <Link to="/login" className="btn btn-sm btn-outline-primary">
              Explore Live Workflow <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>

          <div className="row g-3">
            {STAGES.map((stage) => (
              <div className="col-md-6 col-lg-4" key={stage.num}>
                <div className="hy-feature-card">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="hy-mono fw-semibold px-2 py-1 rounded" style={{ background: 'var(--hy-sand)', color: 'var(--hy-kiswa)', fontSize: '12px' }}>
                      STAGE {stage.num}
                    </span>
                    <svg width="18" height="18" style={{ fill: 'var(--hy-brass)' }}>
                      <use href="#star8" />
                    </svg>
                  </div>
                  <h5 className="fw-bold mb-2">{stage.title}</h5>
                  <p className="text-muted small mb-0">{stage.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-auto py-4" style={{ borderTop: '1px solid var(--hy-line)', background: '#fff' }}>
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2 small text-muted">
          <span>Haj Yatri Portal &middot; Pilgrim & Committee Management</span>
          <div className="d-flex gap-3">
            <Link to="/health" className="text-decoration-none text-muted">API Health</Link>
            <Link to="/login" className="text-decoration-none text-muted">Sign In</Link>
            <Link to="/register" className="text-decoration-none text-muted">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
