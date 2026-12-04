import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'

const REQUIRED_DOCS = [
  { id: 'passport', label: 'Passport' },
  { id: 'aadhaar', label: 'Aadhaar' },
  { id: 'photo', label: 'Photo' },
  { id: 'medical_certificate', label: 'Medical Certificate' }
]

function Documents() {
  const [searchParams] = useSearchParams()
  const [appId, setAppId] = useState(searchParams.get('appId'))
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState('')
  const [file, setFile] = useState(null)
  const [reuploadId, setReuploadId] = useState(null)
  const [activeUploadDocType, setActiveUploadDocType] = useState(null)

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
            setError("You don't have any applications yet. Create one first.")
            setLoading(false)
            return
          }
        }
        await fetchDocuments(currentAppId)
      } catch (err) {
        setError('Failed to load application data.')
        setLoading(false)
      }
    }
    initialize()
  }, [])

  const fetchDocuments = async (applicationId) => {
    try {
      const response = await api.get(`/documents/application/${applicationId}`)
      setDocuments(response.data.documents || [])
    } catch (err) {
      setError('Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e, docType, isReupload, existingDocId = null) => {
    e.preventDefault()
    if (!file) {
      setError('Please select a file')
      return
    }

    setUploading(true)
    setError('')
    setSuccess('')

    const formData = new FormData()
    formData.append('file', file)
    if (!isReupload) {
      formData.append('doc_type', docType)
    }

    try {
      if (isReupload && existingDocId) {
        await api.put(`/documents/${existingDocId}/reupload`, formData)
        setSuccess('Document re-uploaded successfully')
      } else {
        await api.post(`/documents/application/${appId}`, formData)
        setSuccess('Document uploaded successfully')
      }
      setFile(null)
      setActiveUploadDocType(null)
      setReuploadId(null)
      fetchDocuments(appId)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload document')
    } finally {
      setUploading(false)
    }
  }

  const getDocumentStatus = (docType) => {
    return documents.find(d => d.doc_type === docType)
  }

  if (loading) return <div className="container mt-5 text-center">Loading...</div>
  
  if (error && !appId) return <div className="container mt-5 alert alert-danger">{error}</div>

  return (
    <div className="container mt-4 mb-5">
      <h2 className="mb-4">Document Vault</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-4">
        {REQUIRED_DOCS.map((docTypeInfo) => {
          const doc = getDocumentStatus(docTypeInfo.id)
          const status = doc ? doc.status : 'missing'
          
          let badgeClass = 'bg-secondary'
          if (status === 'verified') badgeClass = 'bg-success'
          if (status === 'pending') badgeClass = 'bg-warning text-dark'
          if (status === 'rejected') badgeClass = 'bg-danger'

          const isUploadingThis = activeUploadDocType === docTypeInfo.id

          return (
            <div className="col-md-6" key={docTypeInfo.id}>
              <div className={`card h-100 shadow-sm border-${status === 'rejected' ? 'danger' : 'light'}`}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="card-title mb-0">{docTypeInfo.label}</h5>
                    <span className={`badge ${badgeClass}`}>{status.toUpperCase()}</span>
                  </div>
                  
                  {doc && doc.original_filename && (
                    <p className="text-muted small mb-2">
                      <i className="bi bi-file-earmark-check me-1"></i> {doc.original_filename} ({(doc.file_size / 1024).toFixed(1)} KB)
                    </p>
                  )}

                  {status === 'rejected' && (
                    <div className="alert alert-danger small py-2 mb-3">
                      <strong>Remarks:</strong> {doc.remarks}
                    </div>
                  )}

                  {/* Upload Form */}
                  {(status === 'missing' || status === 'rejected') && (
                    <div className="mt-3 bg-light p-3 rounded">
                      <form onSubmit={(e) => handleUpload(e, docTypeInfo.id, status === 'rejected', doc?.id)}>
                        <div className="mb-2">
                          <input 
                            type="file" 
                            className="form-control form-control-sm" 
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => {
                              setFile(e.target.files[0])
                              setActiveUploadDocType(docTypeInfo.id)
                            }}
                            required 
                          />
                          <small className="text-muted">PDF, JPG, PNG up to 2MB</small>
                        </div>
                        <button 
                          type="submit" 
                          className="btn btn-sm btn-primary w-100" 
                          disabled={uploading || !isUploadingThis}
                        >
                          {uploading && isUploadingThis ? 'Uploading...' : (status === 'rejected' ? 'Re-upload Document' : 'Upload Document')}
                        </button>
                      </form>
                    </div>
                  )}

                  {status === 'pending' && (
                    <div className="text-muted small mt-2">
                      <i className="bi bi-hourglass-split me-1"></i> Under review by officer.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Documents
