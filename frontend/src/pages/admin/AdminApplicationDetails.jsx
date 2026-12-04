import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../services/api'

function AdminApplicationDetails() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [remarks, setRemarks] = useState('')
  const [accForm, setAccForm] = useState({ building_name: '', room_no: '', city: '', check_in_date: '', check_out_date: '' })
  const [transForm, setTransForm] = useState({ mode: 'flight', carrier_name: '', pnr_no: '', from_location: '', to_location: '', departure_datetime: '' })
  
  useEffect(() => {
    fetchData()
  }, [id])

  const fetchData = async () => {
    try {
      const res = await api.get(`/admin/applications/${id}`)
      setData(res.data)
    } catch (err) {
      setError('Failed to load application details')
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (actionPath, payload = {}) => {
    try {
      await api.post(`/admin/applications/${id}/${actionPath}`, payload)
      alert("Action successful")
      fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed')
    }
  }

  const handleAccSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post(`/accommodation/application/${id}`, accForm)
      alert("Accommodation allocated successfully")
      fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to allocate accommodation')
    }
  }

  const handleTransSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post(`/transport/application/${id}`, transForm)
      alert("Transport allocated successfully")
      fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to allocate transport')
    }
  }

  if (loading) return <div className="container mt-5">Loading...</div>
  if (error || !data) return <div className="container mt-5 alert alert-danger">{error}</div>

  const app = data.application
  const pilgrim = data.pilgrim

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Application #{app.application_no} Details</h2>
        <Link to="/admin/applications" className="btn btn-secondary">Back to List</Link>
      </div>

      <div className="row">
        {/* Left Column: Details */}
        <div className="col-md-8">
          <div className="card mb-4">
            <div className="card-header bg-dark text-white">Pilgrim Profile</div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6"><strong>Name:</strong> {pilgrim.name}</div>
                <div className="col-md-6"><strong>Email:</strong> {pilgrim.email}</div>
                <div className="col-md-6"><strong>Phone:</strong> {pilgrim.phone}</div>
                <div className="col-md-6"><strong>Passport:</strong> {pilgrim.profile?.passport_no}</div>
                <div className="col-md-6"><strong>Aadhaar:</strong> {pilgrim.profile?.aadhaar_no}</div>
                <div className="col-md-12"><strong>Address:</strong> {pilgrim.profile?.address}, {pilgrim.profile?.city}</div>
              </div>
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-header bg-dark text-white">Application Data</div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6"><strong>Status:</strong> <span className="badge bg-secondary">{app.status}</span></div>
                <div className="col-md-6"><strong>Haj Year:</strong> {app.haj_year}</div>
                <div className="col-md-6"><strong>Category:</strong> {app.category}</div>
                <div className="col-md-6"><strong>Embarkation:</strong> {app.embarkation_point}</div>
                <div className="col-md-12 text-danger mt-2"><strong>Remarks:</strong> {app.remarks || '-'}</div>
              </div>
            </div>
          </div>
          
          <div className="card mb-4">
            <div className="card-header bg-dark text-white d-flex justify-content-between">
              <span>Documents & Payments Summary</span>
              <div>
                <Link to={`/admin/documents?appId=${app.id}`} className="btn btn-sm btn-outline-light me-2">Manage Docs</Link>
                <Link to={`/admin/payments?appId=${app.id}`} className="btn btn-sm btn-outline-light">Manage Payments</Link>
              </div>
            </div>
            <div className="card-body">
              <p><strong>Documents:</strong> {data.documents.filter(d => d.status === 'verified').length} / {data.documents.length} verified</p>
              <p><strong>Payments:</strong> {data.payments.filter(p => p.status === 'paid').length} / {data.payments.length} paid</p>
            </div>
          </div>

          {/* Accommodation Panel */}
          {app.status === 'approved' && (
            <div className="card mb-4 border-info">
              <div className="card-header bg-info text-white">Accommodation Allocation</div>
              <div className="card-body">
                {data.accommodation ? (
                  <div>
                    <p><strong>Allocated:</strong> {data.accommodation.building_name}, Room {data.accommodation.room_no}</p>
                    <p><strong>City:</strong> {data.accommodation.city} ({data.accommodation.check_in_date} to {data.accommodation.check_out_date})</p>
                  </div>
                ) : (
                  <form onSubmit={handleAccSubmit}>
                    <div className="row g-2">
                      <div className="col-md-4"><input type="text" className="form-control form-control-sm" placeholder="Building" required onChange={e => setAccForm({...accForm, building_name: e.target.value})} /></div>
                      <div className="col-md-4"><input type="text" className="form-control form-control-sm" placeholder="Room No" required onChange={e => setAccForm({...accForm, room_no: e.target.value})} /></div>
                      <div className="col-md-4"><input type="text" className="form-control form-control-sm" placeholder="City" required onChange={e => setAccForm({...accForm, city: e.target.value})} /></div>
                      <div className="col-md-4"><input type="date" className="form-control form-control-sm" required onChange={e => setAccForm({...accForm, check_in_date: e.target.value})} /></div>
                      <div className="col-md-4"><input type="date" className="form-control form-control-sm" required onChange={e => setAccForm({...accForm, check_out_date: e.target.value})} /></div>
                      <div className="col-md-4"><button className="btn btn-sm btn-primary w-100">Allocate</button></div>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* Transport Panel */}
          {app.status === 'approved' && (
            <div className="card mb-4 border-primary">
              <div className="card-header bg-primary text-white">Transport Allocation</div>
              <div className="card-body">
                {data.transport ? (
                  <div>
                    <p><strong>Mode:</strong> {data.transport.mode} via {data.transport.carrier_name}</p>
                    <p><strong>Route:</strong> {data.transport.from_location} to {data.transport.to_location}</p>
                    <p><strong>Departure:</strong> {new Date(data.transport.departure_datetime).toLocaleString()}</p>
                  </div>
                ) : (
                  <form onSubmit={handleTransSubmit}>
                    <div className="row g-2">
                      <div className="col-md-3">
                        <select className="form-select form-select-sm" onChange={e => setTransForm({...transForm, mode: e.target.value})}>
                          <option value="flight">Flight</option>
                          <option value="bus">Bus</option>
                        </select>
                      </div>
                      <div className="col-md-3"><input type="text" className="form-control form-control-sm" placeholder="Carrier" required onChange={e => setTransForm({...transForm, carrier_name: e.target.value})} /></div>
                      <div className="col-md-3"><input type="text" className="form-control form-control-sm" placeholder="PNR" onChange={e => setTransForm({...transForm, pnr_no: e.target.value})} /></div>
                      <div className="col-md-3"><input type="text" className="form-control form-control-sm" placeholder="From" required onChange={e => setTransForm({...transForm, from_location: e.target.value})} /></div>
                      <div className="col-md-4"><input type="text" className="form-control form-control-sm" placeholder="To" required onChange={e => setTransForm({...transForm, to_location: e.target.value})} /></div>
                      <div className="col-md-5"><input type="datetime-local" className="form-control form-control-sm" required onChange={e => setTransForm({...transForm, departure_datetime: e.target.value + 'Z'})} /></div>
                      <div className="col-md-3"><button className="btn btn-sm btn-primary w-100">Allocate</button></div>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Actions */}
        <div className="col-md-4">
          <div className="card mb-4 shadow-sm">
            <div className="card-header bg-warning text-dark fw-bold">Review Actions</div>
            <div className="card-body text-center">
              {app.status === 'submitted' && (
                <button className="btn btn-warning w-100 mb-2" onClick={() => handleAction('review')}>Move to Under Review</button>
              )}
              
              {(app.status === 'submitted' || app.status === 'under_review') && (
                <>
                  <button className="btn btn-success w-100 mb-2" onClick={() => handleAction('approve', { remarks })}>Approve Application</button>
                  <hr />
                  <textarea className="form-control mb-2" placeholder="Rejection Remarks / Approval Notes" value={remarks} onChange={(e) => setRemarks(e.target.value)}></textarea>
                  <button className="btn btn-danger w-100" onClick={() => handleAction('reject', { remarks })}>Reject Application</button>
                </>
              )}

              {app.status === 'approved' && <div className="alert alert-success">This application is Approved.</div>}
              {app.status === 'rejected' && <div className="alert alert-danger">This application was Rejected.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminApplicationDetails
