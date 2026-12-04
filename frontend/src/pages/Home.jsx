import { Link } from 'react-router-dom'

function Home() {
  return (
    <div className="container mt-5">
      <div className="text-center">
        <h1>Haj Yatri Portal</h1>
        <p className="lead">Welcome to the Haj Yatri Portal.</p>
        <div className="d-flex justify-content-center gap-2 mt-3 flex-wrap">
          <Link to="/login" className="btn btn-primary">Sign In</Link>
          <Link to="/register" className="btn btn-success">Register as Pilgrim</Link>
          <Link to="/health" className="btn btn-outline-secondary">Check System Health</Link>
        </div>
      </div>
    </div>
  )
}

export default Home
