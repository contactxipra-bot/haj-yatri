import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function Profile() {
  const [profile, setProfile] = useState({})
  const [isComplete, setIsComplete] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await api.get('/profile')
      setProfile(response.data.profile || {})
      setIsComplete(response.data.is_complete)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await api.put('/profile', profile)
      setSuccess('Profile updated successfully')
      fetchProfile()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="container mt-5">Loading...</div>

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Profile</h2>
      </div>

      {!isComplete && (
        <div className="alert alert-warning">
          Please complete all required fields (DOB, Gender, Address, City, State, Pincode, Passport No, Passport Expiry, Aadhaar, Emergency Contact) to submit applications.
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-6">
                <label>Date of Birth</label>
                <input type="date" name="dob" className="form-control" value={profile.dob || ''} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label>Gender</label>
                <select name="gender" className="form-select" value={profile.gender || ''} onChange={handleChange}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label>Address</label>
              <input type="text" name="address" className="form-control" value={profile.address || ''} onChange={handleChange} />
            </div>

            <div className="row mb-3">
              <div className="col-md-4">
                <label>City</label>
                <input type="text" name="city" className="form-control" value={profile.city || ''} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label>State</label>
                <input type="text" name="state" className="form-control" value={profile.state || ''} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label>Pincode (6 digits)</label>
                <input type="text" name="pincode" className="form-control" value={profile.pincode || ''} onChange={handleChange} minLength={6} maxLength={6} />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-md-4">
                <label>Passport Number</label>
                <input type="text" name="passport_no" className="form-control" value={profile.passport_no || ''} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label>Passport Expiry</label>
                <input type="date" name="passport_expiry" className="form-control" value={profile.passport_expiry || ''} onChange={handleChange} />
              </div>
              <div className="col-md-4">
                <label>Aadhaar Number (12 digits)</label>
                <input type="text" name="aadhaar_no" className="form-control" value={profile.aadhaar_no || ''} onChange={handleChange} minLength={12} maxLength={12} />
              </div>
            </div>

            <div className="row mb-4">
              <div className="col-md-6">
                <label>Emergency Contact Name</label>
                <input type="text" name="emergency_contact_name" className="form-control" value={profile.emergency_contact_name || ''} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label>Emergency Contact Phone (10 digits)</label>
                <input type="text" name="emergency_contact_phone" className="form-control" value={profile.emergency_contact_phone || ''} onChange={handleChange} minLength={10} maxLength={10} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-100" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Profile
