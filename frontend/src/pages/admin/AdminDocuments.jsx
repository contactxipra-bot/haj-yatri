import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../services/api'

function AdminDocuments() {
  const [searchParams] = useSearchParams()
  const appId = searchParams.get('appId')
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const [rejectId, setRejectId] = useState(null)
  const [remarks, setRemarks] = useState('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (appId) {
      fetchDocuments()
    } else {
      setLoading(false)
    }
  }, [appId])

  const fetchDocuments = async () => {
    try {
      const response = await api.get(`/documents/admin/application/${appId}`)
      setDocuments(response.data.documents || [])
    } catch (err) {
      setError('Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (docId) => {
    setProcessing(true)
    setError('')
    setSuccess('')
    try {
      await api.post(`/documents/${docId}/verify`)
      setSuccess('Document verified successfully')
      fetchDocuments()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to verify document')
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async (e) => {
    e.preventDefault()
    if (!remarks.trim()) {
      setError('Remarks are required to reject a document')
      return
    }

    setProcessing(true)
    setError('')
    setSuccess('')
    try {
      await api.post(`/documents/${rejectId}/reject`, { remarks })
      setSuccess('Document rejected successfully')
      setRejectId(null)
      setRemarks('')
      fetchDocuments()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject document')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="container mt-4 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Document Verification</h2>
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
                  window.location.href = `/admin/documents?appId=${e.target.value}`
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
      ) : documents.length === 0 ? (
        <div className="alert alert-info">No documents found for Application #{appId}.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>Type</th>
                <th>Original File</th>
                <th>Size (KB)</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Uploaded At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map(doc => (
                <tr key={doc.id}>
                  <td>{doc.doc_type}</td>
                  <td>{doc.original_filename}</td>
                  <td>{Math.round(doc.file_size / 1024)} KB</td>
                  <td>
                    <span className={`badge bg-${doc.status === 'verified' ? 'success' : doc.status === 'rejected' ? 'danger' : 'warning'}`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="text-danger">{doc.remarks || '-'}</td>
                  <td>{new Date(doc.uploaded_at).toLocaleString()}</td>
                  <td>
                    {doc.status === 'pending' && rejectId !== doc.id && (
                      <div className="btn-group">
                        <button className="btn btn-sm btn-success" onClick={() => handleVerify(doc.id)} disabled={processing}>Verify</button>
                        <button className="btn btn-sm btn-danger" onClick={() => setRejectId(doc.id)} disabled={processing}>Reject</button>
                      </div>
                    )}
                    {rejectId === doc.id && (
                      <form onSubmit={handleReject} className="mt-2">
                        <textarea className="form-control form-control-sm mb-2" placeholder="Rejection Remarks..." value={remarks} onChange={(e) => setRemarks(e.target.value)} required />
                        <div className="btn-group w-100">
                          <button type="submit" className="btn btn-sm btn-danger" disabled={processing}>Confirm Reject</button>
                          <button type="button" className="btn btn-sm btn-secondary" onClick={() => {setRejectId(null); setRemarks('');}}>Cancel</button>
                        </div>
                      </form>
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

export default AdminDocuments
