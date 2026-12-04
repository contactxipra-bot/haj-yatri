import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'

function Transport() {
  const [searchParams] = useSearchParams()
  const appId = searchParams.get('appId')
  const [trans, setTrans] = useState(null)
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
      const response = await api.get(`/transport/application/${appId}`)
      setTrans(response.data.transport)
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Transport allocation is pending from admin.')
      } else {
        setError('Failed to load transport details')
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="container mt-5">Loading...</div>

  return (
    <div className="container mt-5 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Transport Details</h2>
      </div>

      {!trans && !loading ? (
        <div className="alert alert-info">
          {error || "Transport details will be available after your application is approved and allocated."}
        </div>
      ) : trans ? (
        <div className="card shadow-sm border-primary">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">Your Allotted Travel Details</h5>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">Mode of Transport:</div>
              <div className="col-md-6 text-capitalize">{trans.mode}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">Carrier / Flight Name:</div>
              <div className="col-md-6">{trans.carrier_name}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">PNR / Ticket No:</div>
              <div className="col-md-6">{trans.pnr_no || 'N/A'}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">From Location:</div>
              <div className="col-md-6">{trans.from_location}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">To Location:</div>
              <div className="col-md-6">{trans.to_location}</div>
            </div>
            <div className="row mb-3">
              <div className="col-md-6 fw-bold">Departure Date & Time:</div>
              <div className="col-md-6">{new Date(trans.departure_datetime).toLocaleString()}</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Transport
