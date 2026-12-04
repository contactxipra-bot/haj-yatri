import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'

function Payments() {
  const [searchParams] = useSearchParams()
  const [appId, setAppId] = useState(searchParams.get('appId'))
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    amount: '',
    payment_mode: 'NEFT',
    reference_no: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const initialize = async () => {
      try {
        let currentAppId = appId;
        if (!currentAppId) {
          const appRes = await api.get('/applications')
          const apps = appRes.data.applications || []
          if (apps.length > 0) {
            currentAppId = apps[apps.length - 1].id
            setAppId(currentAppId)
          } else {
            setError("You don't have any applications yet.")
            setLoading(false)
            return
          }
        }
        await fetchPayments(currentAppId)
      } catch (err) {
        setError('Failed to load application data.')
        setLoading(false)
      }
    }
    initialize()
  }, [])

  const fetchPayments = async (applicationId) => {
    try {
      const response = await api.get(`/payments/application/${applicationId}`)
      setPayments(response.data.payments || [])
    } catch (err) {
      setError('Failed to load payments')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      await api.post(`/payments/application/${appId}`, {
        amount: parseFloat(formData.amount),
        payment_mode: formData.payment_mode,
        reference_no: formData.reference_no
      })
      setSuccess('Payment record submitted successfully')
      setFormData({ amount: '', payment_mode: 'NEFT', reference_no: '' })
      fetchPayments(appId)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit payment')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="container mt-5 text-center">Loading...</div>
  if (error && !appId) return <div className="container mt-5 alert alert-danger">{error}</div>

  return (
    <div className="container mt-4 mb-5">
      <h2 className="mb-4">Offline Payment Record</h2>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row">
        <div className="col-md-5">
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-white">
              <h5 className="mb-0">Record Offline Payment</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label>Amount (₹)</label>
                  <input type="number" name="amount" className="form-control" value={formData.amount} onChange={handleChange} required min="1" />
                </div>
                <div className="mb-3">
                  <label>Payment Mode</label>
                  <select name="payment_mode" className="form-control form-select" value={formData.payment_mode} onChange={handleChange} required>
                    <option value="NEFT">NEFT</option>
                    <option value="Cheque">Cheque</option>
                    <option value="DD">Demand Draft (DD)</option>
                    <option value="Cash">Cash Deposit</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label>Reference Number (UTR/Cheque No)</label>
                  <input type="text" name="reference_no" className="form-control" value={formData.reference_no} onChange={handleChange} required />
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Payment Record'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card shadow-sm">
            <div className="card-header bg-white">
              <h5 className="mb-0">Payment History</h5>
            </div>
            <div className="card-body p-0">
              {payments.length === 0 ? (
                <div className="p-4 text-center text-muted">No payments recorded yet.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Amount</th>
                        <th>Mode</th>
                        <th>Ref No</th>
                        <th>Status</th>
                        <th>Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map(p => (
                        <tr key={p.id}>
                          <td>₹{p.amount}</td>
                          <td>{p.payment_mode}</td>
                          <td>{p.reference_no}</td>
                          <td>
                            <span className={`badge bg-${p.status === 'paid' ? 'success' : p.status === 'failed' ? 'danger' : 'warning text-dark'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td>
                            {p.receipt_no ? (
                              <div>
                                <small className="fw-bold">{p.receipt_no}</small><br/>
                                <small className="text-muted">{new Date(p.paid_at).toLocaleDateString()}</small>
                              </div>
                            ) : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Payments
