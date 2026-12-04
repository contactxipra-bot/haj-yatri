import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import api from '../services/api'

function ApplicationForm() {
  const [searchParams] = useSearchParams()
  const appId = searchParams.get('id')
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    haj_year: new Date().getFullYear(),
    category: 'Azizia',
    embarkation_point: '',
    companions_count: 0
  })
  
  const [loading, setLoading] = useState(!!appId)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  useEffect(() => {
    if (appId) {
      const fetchDraft = async () => {
        try {
          const response = await api.get(`/applications/${appId}`)
          const app = response.data.application
          if (app.status !== 'draft') {
            navigate('/applications')
            return
          }
          setFormData({
            haj_year: app.haj_year,
            category: app.category,
            embarkation_point: app.embarkation_point,
            companions_count: app.companions_count
          })
        } catch (err) {
          setError('Failed to load application draft')
        } finally {
          setLoading(false)
        }
      }
      fetchDraft()
    }
  }, [appId, navigate])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSaveDraft = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      if (appId) {
        await api.put(`/applications/${appId}`, formData)
        setSuccess('Draft updated successfully')
      } else {
        await api.post('/applications', formData)
        navigate('/applications')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save draft')
    } finally {
      setSaving(false)
    }
  }

  const handleSubmitApplication = async () => {
    if (!appId) {
      setError('Please save the draft first before submitting.')
      return
    }
    
    if (!window.confirm('Are you sure you want to submit? This action cannot be undone.')) return
    
    setSaving(true)
    setError('')
    try {
      await api.post(`/applications/${appId}/submit`)
      navigate('/applications')
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit application'
      setError(msg)
      if (msg.includes('Complete your profile')) {
        // Option to redirect or just show the error.
        setError(`${msg} - Please go to My Profile to complete it.`)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="container mt-5">Loading...</div>

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>{appId ? 'Edit Application Draft' : 'New Application Draft'}</h2>
        <Link to="/applications" className="btn btn-secondary">Back</Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSaveDraft}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label>Haj Year</label>
                <input type="number" name="haj_year" className="form-control" value={formData.haj_year} onChange={handleChange} required />
              </div>
              <div className="col-md-6">
                <label>Category</label>
                <select name="category" className="form-select" value={formData.category} onChange={handleChange} required>
                  <option value="Azizia">Azizia</option>
                  <option value="Green">Green</option>
                </select>
              </div>
            </div>

            <div className="row mb-4">
              <div className="col-md-6">
                <label>Embarkation Point</label>
                <input type="text" name="embarkation_point" className="form-control" value={formData.embarkation_point} onChange={handleChange} required />
              </div>
              <div className="col-md-6">
                <label>Companions Count</label>
                <input type="number" name="companions_count" className="form-control" value={formData.companions_count} onChange={handleChange} min={0} required />
              </div>
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
              
              {appId && (
                <button type="button" className="btn btn-success" onClick={handleSubmitApplication} disabled={saving}>
                  Submit Application
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ApplicationForm
