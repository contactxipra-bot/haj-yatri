import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'

function Accommodation() {
  const [searchParams] = useSearchParams()
  const appId = searchParams.get('appId')
  const [acc, setAcc] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (appId) {
      fetchData()
    } else {
      setLoading(false)
      setError('No application ID specified.')
    }
  }, [appId])

  const fetchData = async () => {
    try {
      const response = await api.get(`/accommodation/application/${appId}`)
      setAcc(response.data.accommodation)
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Accommodation allocation is pending from admin.')
      } else {
        setError('Failed to load accommodation details')
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="container mt-5">Loading...</div>

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Accommodation Details</h2>
      </div>

      {!acc && !loading ? (
        <div className="alert alert-info">
          {error || "Accommodation details will be available after your application is approved and allocated."}
        </div>
      ) : acc ? (
        <div className="card shadow-sm border-info">
          <div className="card-header bg-info text-white">
            <h5 className="mb-0">Your Allotted Accommodation</h5>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">Building Name:</div>
              <div className="col-md-6">{acc.building_name}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">Room No:</div>
              <div className="col-md-6">{acc.room_no}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">City:</div>
              <div className="col-md-6">{acc.city}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">Check-In Date:</div>
              <div className="col-md-6">{acc.check_in_date}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">Check-Out Date:</div>
              <div className="col-md-6">{acc.check_out_date}</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Accommodation
