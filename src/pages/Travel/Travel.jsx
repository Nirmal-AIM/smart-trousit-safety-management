import React, { useState, useEffect, useRef } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import './Travel.css'

export default function Travel() {
  const [touristId, setTouristId] = useState('')
  const [isVerified, setIsVerified] = useState(false)

  // Map state
  const mapRef = useRef(null)
  const [mapObj, setMapObj] = useState(null)
  const [routeLine, setRouteLine] = useState(null)
  const [startMarker, setStartMarker] = useState(null)
  const [endMarker, setEndMarker] = useState(null)

  const [sourceText, setSourceText] = useState('')
  const [destText, setDestText] = useState('')
  const [isCalculating, setIsCalculating] = useState(false)

  // Route results
  const [distance, setDistance] = useState('--')
  const [duration, setDuration] = useState('--')
  const [estimatedFare, setEstimatedFare] = useState('--')

  useEffect(() => {
    // If tourist has logged in via Guide page, we can auto-fill or auto-verify
    const loggedInId = localStorage.getItem('touristId')
    if (localStorage.getItem('touristLoggedIn') === 'true' && loggedInId) {
      setTouristId(loggedInId)
      setIsVerified(true)
    }
  }, [])

  // Map Initialization with script load check
  useEffect(() => {
    let timer;
    const initMap = () => {
      if (window.L && isVerified && mapRef.current && !mapObj) {
        const map = window.L.map(mapRef.current).setView([28.6304, 77.2177], 12)
        
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map)

        setMapObj(map)
      } else if (!window.L && isVerified) {
        // Poll every 100ms
        timer = setTimeout(initMap, 100)
      }
    }

    initMap()

    return () => clearTimeout(timer)
  }, [isVerified, mapObj])

  // Geocodes a place name to coordinates using Nominatim
  const geocodePlace = async (query) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=in&limit=1`
      )
      const data = await response.json()
      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lon: parseFloat(data[0].lon),
          displayName: data[0].display_name
        }
      }
      return null
    } catch (err) {
      console.error(err)
      return null
    }
  }

  const calculateRoute = async () => {
    if (!sourceText.trim() || !destText.trim()) {
      alert('Please enter both Pickup and Destination locations.')
      return
    }

    if (!mapObj) {
      alert('Map is still loading. Please wait.')
      return
    }

    setIsCalculating(true)
    
    // Geocode both points
    const startLoc = await geocodePlace(sourceText)
    const endLoc = await geocodePlace(destText)

    if (!startLoc || !endLoc) {
      setIsCalculating(false)
      alert('Could not resolve pickup or destination location. Try typing more specific landmarks in India.')
      return
    }

    try {
      // Query Open Source Routing Machine (OSRM)
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${startLoc.lon},${startLoc.lat};${endLoc.lon},${endLoc.lat}?overview=full&geometries=geojson`
      )
      const data = await response.json()
      setIsCalculating(false)

      if (data && data.routes && data.routes.length > 0) {
        const route = data.routes[0]
        
        // Convert OSRM coordinates [lon, lat] to Leaflet coordinates [lat, lon]
        const pathCoords = route.geometry.coordinates.map(pt => [pt[1], pt[0]])

        // Clear existing markers & route
        if (routeLine) {
          mapObj.removeLayer(routeLine)
        }
        if (startMarker) {
          mapObj.removeLayer(startMarker)
        }
        if (endMarker) {
          mapObj.removeLayer(endMarker)
        }

        // Draw new polyline route
        const polyline = window.L.polyline(pathCoords, {
          color: '#2563eb',
          weight: 6,
          opacity: 0.8
        }).addTo(mapObj)
        setRouteLine(polyline)

        // Draw start/end markers
        const sMarker = window.L.marker([startLoc.lat, startLoc.lon])
          .addTo(mapObj)
          .bindPopup(`<b>Pickup:</b> ${startLoc.displayName}`)
        const eMarker = window.L.marker([endLoc.lat, endLoc.lon])
          .addTo(mapObj)
          .bindPopup(`<b>Destination:</b> ${endLoc.displayName}`)

        setStartMarker(sMarker)
        setEndMarker(eMarker)

        // Zoom map to fit route
        mapObj.fitBounds(polyline.getBounds())

        // Calculate and update stats
        const distKm = (route.distance / 1000).toFixed(1)
        const durMins = (route.duration / 60).toFixed(0)

        setDistance(`${distKm} km`)
        setDuration(`${durMins} mins`)

        // Fare calculation: ₹12 per km, minimum ₹50
        const fare = Math.max(50, Math.round(parseFloat(distKm) * 12))
        setEstimatedFare(`₹${fare}`)
      } else {
        alert('Could not calculate a driveable route between these locations.')
      }
    } catch (err) {
      setIsCalculating(false)
      alert('Error fetching route directions from OSRM. Please try again.')
    }
  }

  const handleVerify = () => {
    if (touristId && touristId.trim().startsWith('DT')) {
      setIsVerified(true)
    } else {
      alert('Please enter a valid Tourist ID starting with DT (e.g., DT2024001)')
    }
  }

  const handleBook = (transportName) => {
    alert(`Booking ${transportName} service. Driver has been notified with your OpenStreetMap coordinates!`)
  }

  const handleAction = (action) => {
    alert(`Opening ${action}...`)
  }

  return (
    <div className="travel-page">
      <Navbar />

      <div className="container">
        {!isVerified ? (
          <div className="verification-section" id="verification-section">
            <h2 className="verification-title">Blockchain Tourist ID Verification</h2>
            <p className="verification-desc">Please enter your Digital Tourist ID to access transport services</p>
            
            <div className="verification-form">
              <div className="form-group">
                <label htmlFor="tourist-id">Digital Tourist ID</label>
                <input 
                  type="text" 
                  id="tourist-id" 
                  value={touristId}
                  onChange={(e) => setTouristId(e.target.value)}
                  placeholder="Enter your DTID (e.g., DT2024001)"
                />
              </div>
              <button className="verify-btn" onClick={handleVerify}>Verify ID</button>
            </div>
          </div>
        ) : (
          <div className="transport-content" id="transport-content">
            <div className="page-header">
              <h1>Transport Service</h1>
              <p>Safety-first transportation with verified drivers, real-time tracking, and integrated emergency response</p>
            </div>

            {/* Google Directions Planner Section */}
            <div className="route-planner-section">
              <h2>Select Your Safe Route</h2>
              <div className="route-form">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Pickup Location</label>
                  <input 
                    type="text" 
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                    placeholder="Enter pickup location (e.g., Indira Gandhi Airport)" 
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Destination Location</label>
                  <input 
                    type="text" 
                    value={destText}
                    onChange={(e) => setDestText(e.target.value)}
                    placeholder="Enter drop destination (e.g., Red Fort)" 
                  />
                </div>
                <button className="route-calc-btn" onClick={calculateRoute} disabled={isCalculating}>
                  {isCalculating ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> Routing...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-route"></i> Calculate Route
                    </>
                  )}
                </button>
              </div>

              {/* Map Panel */}
              <div ref={mapRef} className="route-map-container"></div>

              {/* Calculated Outputs */}
              <div className="route-results">
                <div className="route-stat">
                  <div className="route-stat-val">{distance}</div>
                  <div className="route-stat-lbl">Real distance</div>
                </div>
                <div className="route-stat">
                  <div className="route-stat-val">{duration}</div>
                  <div className="route-stat-lbl">Est. Duration</div>
                </div>
                <div className="route-stat">
                  <div className="route-stat-val">{estimatedFare}</div>
                  <div className="route-stat-lbl">Calculated Cost</div>
                </div>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">4</div>
                <div className="stat-label">Active Rides</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">2.4m</div>
                <div className="stat-label">Avg Response Time</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">99.2%</div>
                <div className="stat-label">Safety Score</div>
              </div>
            </div>

            <h2 className="section-title">Available Transport Options</h2>
            <div className="transport-options">
              {/* Safety Taxi */}
              <div className="transport-card">
                <div className="transport-header">
                  <div className="transport-name">
                    Safety Taxi
                    <span className="transport-rating">4.8</span>
                  </div>
                  <div className="transport-tags">
                    <span className="transport-tag">GPS Safe</span>
                  </div>
                  <div className="transport-details">
                    <div className="transport-time">3 min</div>
                    <div className="transport-price">₹12/km</div>
                  </div>
                  <div className="transport-description">Verified drivers with real-time tracking</div>
                </div>
                <div className="transport-features">
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> GPS Tracking
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Emergency Button
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Driver Verification
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Route Monitoring
                  </div>
                </div>
                <div className="transport-footer">
                  <button className="book-btn" onClick={() => handleBook('Safety Taxi')}>Book Now</button>
                </div>
              </div>

              {/* Tourist Bus */}
              <div className="transport-card">
                <div className="transport-header">
                  <div className="transport-name">
                    Tourist Bus
                    <span className="transport-rating">4.6</span>
                  </div>
                  <div className="transport-tags">
                    <span className="transport-tag">GPS Safe</span>
                  </div>
                  <div className="transport-details">
                    <div className="transport-time">15 min</div>
                    <div className="transport-price">₹6/km</div>
                  </div>
                  <div className="transport-description">Guided tours with safety protocols</div>
                </div>
                <div className="transport-features">
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Tour Guide
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Group Safety
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Emergency Exits
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> First Aid Kit
                  </div>
                </div>
                <div className="transport-footer">
                  <button className="book-btn" onClick={() => handleBook('Tourist Bus')}>Book Now</button>
                </div>
              </div>

              {/* Smart Auto */}
              <div className="transport-card">
                <div className="transport-header">
                  <div className="transport-name">
                    Smart Auto
                    <span className="transport-rating">4.4</span>
                  </div>
                  <div className="transport-tags">
                    <span className="transport-tag">GPS Safe</span>
                  </div>
                  <div className="transport-details">
                    <div className="transport-time">5 min</div>
                    <div className="transport-price">₹8/km</div>
                  </div>
                  <div className="transport-description">IoT-enabled auto-rickshaws</div>
                </div>
                <div className="transport-features">
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Fare Calculator
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Safety Alerts
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Route Optimization
                  </div>
                  <div className="transport-feature">
                    <i className="fas fa-check-circle"></i> Digital Payment
                  </div>
                </div>
                <div className="transport-footer">
                  <button className="book-btn" onClick={() => handleBook('Smart Auto')}>Book Now</button>
                </div>
              </div>
            </div>

            <div className="drivers-section">
              <h2 className="section-title">Nearby Verified Drivers</h2>
              <div className="drivers-grid">
                <div className="driver-card">
                  <div className="driver-header">
                    <div className="driver-avatar">RK</div>
                    <div className="driver-info">
                      <div className="driver-name">Rajesh Kumar</div>
                      <div className="driver-contact">+91 98765 XXXXX</div>
                      <div className="driver-type">Taxi</div>
                    </div>
                  </div>
                  <div className="driver-details">
                    <div className="driver-detail">
                      <span className="detail-label">Location:</span>
                      <span className="detail-value">Near Gateway of India</span>
                    </div>
                    <div className="driver-detail">
                      <span className="detail-label">Distance:</span>
                      <span className="detail-value">0.8 km</span>
                    </div>
                    <div className="driver-detail">
                      <span className="detail-label">Rides:</span>
                      <span className="detail-value">1,247</span>
                    </div>
                  </div>
                  <div className="driver-features">
                    <div className="feature-title">Safety Features:</div>
                    <ul className="features-list">
                      <li className="feature-item">
                        <i className="fas fa-check"></i> Emergency Button
                      </li>
                      <li className="feature-item">
                        <i className="fas fa-check"></i> Real-time Tracking
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="driver-card">
                  <div className="driver-header">
                    <div className="driver-avatar">PS</div>
                    <div className="driver-info">
                      <div className="driver-name">Priya Sharma</div>
                      <div className="driver-contact">+91 87654 XXXXX</div>
                      <div className="driver-type">Auto</div>
                    </div>
                  </div>
                  <div className="driver-details">
                    <div className="driver-detail">
                      <span className="detail-label">Location:</span>
                      <span className="detail-value">Colaba Market</span>
                    </div>
                    <div className="driver-detail">
                      <span className="detail-label">Distance:</span>
                      <span className="detail-value">1.2 km</span>
                    </div>
                    <div className="driver-detail">
                      <span className="detail-label">Rides:</span>
                      <span className="detail-value">892</span>
                    </div>
                  </div>
                  <div className="driver-features">
                    <div className="feature-title">Safety Features:</div>
                    <ul className="features-list">
                      <li className="feature-item">
                        <i className="fas fa-check"></i> GPS Tracking
                      </li>
                      <li className="feature-item">
                        <i className="fas fa-check"></i> Panic Alert
                      </li>
                      <li className="feature-item">
                        <i className="fas fa-check"></i> Driver Verification
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="driver-card">
                  <div className="driver-header">
                    <div className="driver-avatar">MA</div>
                    <div className="driver-info">
                      <div className="driver-name">Mohammed Ali</div>
                      <div className="driver-contact">+91 76543 XXXXX</div>
                      <div className="driver-type">Bus</div>
                    </div>
                  </div>
                  <div className="driver-details">
                    <div className="driver-detail">
                      <span className="detail-label">Location:</span>
                      <span className="detail-value">Marine Drive</span>
                    </div>
                    <div className="driver-detail">
                      <span className="detail-label">Distance:</span>
                      <span className="detail-value">2.1 km</span>
                    </div>
                    <div className="driver-detail">
                      <span className="detail-label">Rides:</span>
                      <span className="detail-value">634</span>
                    </div>
                  </div>
                  <div className="driver-features">
                    <div className="feature-title">Safety Features:</div>
                    <ul className="features-list">
                      <li className="feature-item">
                        <i className="fas fa-check"></i> Tour Guide
                      </li>
                      <li className="feature-item">
                        <i className="fas fa-check"></i> Group Safety
                      </li>
                      <li className="feature-item">
                        <i className="fas fa-check"></i> Emergency Protocol
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="safety-section">
              <h2 className="section-title">Transport Safety Features</h2>
              <div className="safety-grid">
                <div>
                  <div className="safety-card">
                    <h3 className="safety-title">Panic Button</h3>
                    <p className="safety-desc">Instant alerts to authorities and contacts</p>
                  </div>
                  <div className="safety-card">
                    <h3 className="safety-title">Route Monitoring</h3>
                    <p className="safety-desc">AI-powered route deviation detection</p>
                  </div>
                  <div className="safety-card">
                    <h3 className="safety-title">Connected Vehicles</h3>
                    <p className="safety-desc">IoT sensors for health and safety monitoring</p>
                  </div>
                </div>
                <div>
                  <div className="safety-card">
                    <h3 className="safety-title">Emergency Transport Protocol</h3>
                    <p className="safety-desc">In case of emergency during transport, our integrated safety system ensures immediate response:</p>
                    
                    <h4>Automatic Response:</h4>
                    <ul className="protocol-list">
                      <li className="protocol-item">
                        <i className="fas fa-bell"></i> Instant location sharing with authorities
                      </li>
                      <li className="protocol-item">
                        <i className="fas fa-bell"></i> Emergency contact notification
                      </li>
                      <li className="protocol-item">
                        <i className="fas fa-bell"></i> Real-time audio/video recording
                      </li>
                    </ul>
                    
                    <h4>Manual Actions:</h4>
                    <ul className="protocol-list">
                      <li className="protocol-item">
                        <i className="fas fa-hand-point-up"></i> Press panic button in vehicle
                      </li>
                      <li className="protocol-item">
                        <i className="fas fa-microphone"></i> Voice command: "Emergency Help"
                      </li>
                      <li className="protocol-item">
                        <i className="fas fa-mobile-alt"></i> Shake phone vigorously (3x)
                      </li>
                    </ul>
                  </div>
                  
                  <div className="action-buttons">
                    <button className="action-btn guidelines-btn" onClick={() => handleAction('Safety Guidelines')}>View Safety Guidelines</button>
                    <button className="action-btn contacts-btn" onClick={() => handleAction('Emergency Contacts')}>Emergency Contacts</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
