import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

function AdminApplications() {
  const [data, setData] = useState({ applications: [], pagination: {} })
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', status: '', haj_year: '', page: 1 })

  useEffect(() => {
    fetchApplications()
  }, [filters.page, filters.status, filters.haj_year])

  const fetchApplications = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.search) params.append('search', filters.search)
      if (filters.status) params.append('status', filters.status)
      if (filters.haj_year) params.append('haj_year', filters.haj_year)
      params.append('page', filters.page)
      params.append('per_page', 10)

      const res = await api.get(`/admin/applications?${params.toString()}`)
      setData(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setFilters({ ...filters, page: 1 })
    fetchApplications()
  }

  return (
    <div className="container mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Applications</h2>
      </div>

      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <form className="row g-3" onSubmit={handleSearch}>
            <div className="col-md-4">
              <input type="text" className="form-control" placeholder="Search Application No, Email, Passport..." 
                value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} />
            </div>
            <div className="col-md-3">
              <select className="form-select" value={filters.status} onChange={(e) => setFilters({...filters, status: e.target.value, page: 1})}>
                <option value="">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="col-md-3">
              <input type="number" className="form-control" placeholder="Haj Year (e.g. 2026)" 
                value={filters.haj_year} onChange={(e) => setFilters({...filters, haj_year: e.target.value, page: 1})} />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-primary w-100">Search</button>
            </div>
          </form>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-bordered table-striped">
              <thead className="table-dark">
                <tr>
                  <th>App No.</th>
                  <th>Pilgrim Name</th>
                  <th>Passport</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.applications.map(app => (
                  <tr key={app.id}>
                    <td className="fw-bold">{app.application_no}</td>
                    <td>{app.pilgrim.name}<br/><small className="text-muted">{app.pilgrim.email}</small></td>
                    <td>{app.pilgrim.passport_no || 'N/A'}</td>
                    <td>{app.haj_year}</td>
                    <td><span className="badge bg-secondary">{app.status}</span></td>
                    <td>
                      <Link to={`/admin/applications/${app.id}`} className="btn btn-sm btn-info text-white">View Details</Link>
                    </td>
                  </tr>
                ))}
                {data.applications.length === 0 && (
                  <tr><td colSpan="6" className="text-center">No applications found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="d-flex justify-content-between align-items-center mt-3">
            <span>Showing Page {data.pagination.page} of {data.pagination.pages} (Total: {data.pagination.total})</span>
            <div>
              <button className="btn btn-sm btn-outline-primary me-2" 
                disabled={data.pagination.page <= 1} 
                onClick={() => setFilters({...filters, page: filters.page - 1})}>Previous</button>
              <button className="btn btn-sm btn-outline-primary" 
                disabled={data.pagination.page >= data.pagination.pages} 
                onClick={() => setFilters({...filters, page: filters.page + 1})}>Next</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default AdminApplications
