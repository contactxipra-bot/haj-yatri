import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../services/api'

function AdminPayments() {
  const [searchParams] = useSearchParams()
  const appId = searchParams.get('appId')
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (appId) {
      fetchPayments()
    } else {
      setLoading(false)
    }
  }, [appId])

  const fetchPayments = async () => {
    try {
      const response = await api.get(`/payments/admin/application/${appId}`)
      setPayments(response.data.payments || [])
    } catch (err) {
      setError('Failed to load payments')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async (paymentId) => {
    if (!window.confirm("Are you sure you want to confirm this offline payment?")) return;
    
    setProcessing(true)
    setError('')
    setSuccess('')
    try {
      const response = await api.post(`/payments/${paymentId}/confirm`)
      setSuccess(`Payment confirmed! Receipt No: ${response.data.payment.receipt_no}`)
      fetchPayments()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to confirm payment')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="container mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Payment Verification</h2>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form className="d-flex gap-2 align-items-center">
            <label className="fw-bold">Application ID:</label>
            <input 
              type="text" 
              className="form-control w-auto" 
              defaultValue={appId || ''} 
              onBlur={(e) => {
                if (e.target.value) {
                  window.location.href = `/admin/payments?appId=${e.target.value}`
                }
              }} 
              placeholder="Enter ID and click away" 
            />
          </form>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : !appId ? (
        <div className="alert alert-info">Please enter an application ID above.</div>
      ) : payments.length === 0 ? (
        <div className="alert alert-info">No payment records found for Application #{appId}.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>Amount</th>
                <th>Mode</th>
                <th>Ref No.</th>
                <th>Status</th>
                <th>Receipt No.</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id}>
                  <td>₹{p.amount}</td>
                  <td>{p.payment_mode}</td>
                  <td>{p.reference_no}</td>
                  <td>
                    <span className={`badge bg-${p.status === 'paid' ? 'success' : p.status === 'failed' ? 'danger' : 'warning'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="text-success fw-bold">{p.receipt_no || '-'}</td>
                  <td>{new Date(p.created_at).toLocaleString()}</td>
                  <td>
                    {p.status === 'pending' && (
                      <button className="btn btn-sm btn-success" onClick={() => handleConfirm(p.id)} disabled={processing}>
                        Confirm Payment
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminPayments
