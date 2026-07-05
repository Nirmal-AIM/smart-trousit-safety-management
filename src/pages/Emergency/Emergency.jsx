import React, { useState, useEffect, useRef } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { db } from '../../firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import './Emergency.css'

export default function Emergency() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [alphaEta, setAlphaEta] = useState(3)
  const [medicalEta, setMedicalEta] = useState(7)
  const [supportEta, setSupportEta] = useState(5)
  const [safetyTime, setSafetyTime] = useState(8)
  const [lostTime, setLostTime] = useState(3) // in hours
  const [lostMinTime, setLostMinTime] = useState(25) // for the detail tab
  const [situation, setSituation] = useState('Medical')
  const [customDesc, setCustomDesc] = useState('')

  // Maps and Geolocation State
  const mapRef = useRef(null)
  const [mapObj, setMapObj] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [nearbyResponders, setNearbyResponders] = useState([])
  const [responderType, setResponderType] = useState('hospital') // hospital or police
  const [isSearching, setIsSearching] = useState(false)
  const [markersList, setMarkersList] = useState([])

  // Countdown timer for ETAs
  useEffect(() => {
    const interval = setInterval(() => {
      setAlphaEta(prev => (prev > 0 ? prev - 1 : 0))
      setMedicalEta(prev => (prev > 0 ? prev - 1 : 0))
      setSupportEta(prev => (prev > 0 ? prev - 1 : 0))
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  // Countup timer for emergency times
  useEffect(() => {
    const interval = setInterval(() => {
      setSafetyTime(prev => prev + 1)
      setLostMinTime(prev => prev + 1)
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  // Map Initialization & Geolocation Check with script load check
  useEffect(() => {
    let timer;
    const runInit = () => {
      if (window.L && activeTab === 'response-center') {
        // Clear previous map if active to prevent multiple canvas bindings
        if (!userLocation) {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (position) => {
                const coords = {
                  lat: position.coords.latitude,
                  lng: position.coords.longitude
                }
                setUserLocation(coords)
                initEmergencyMap(coords)
              },
              () => {
                // Default to Delhi center if denied
                const defaultCoords = { lat: 28.6304, lng: 77.2177 }
                setUserLocation(defaultCoords)
                initEmergencyMap(defaultCoords)
              }
            )
          } else {
            const defaultCoords = { lat: 28.6304, lng: 77.2177 }
            setUserLocation(defaultCoords)
            initEmergencyMap(defaultCoords)
          }
        } else {
          initEmergencyMap(userLocation)
        }
      } else if (!window.L && activeTab === 'response-center') {
        // Poll every 100ms
        timer = setTimeout(runInit, 100)
      }
    }

    runInit()

    return () => clearTimeout(timer)
  }, [activeTab, responderType, userLocation])

  const initEmergencyMap = (coords) => {
    if (!mapRef.current) return

    // If map already initialized, clear previous markers and reuse
    let map = mapObj
    if (!map) {
      map = window.L.map(mapRef.current).setView([coords.lat, coords.lng], 13)
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map)
      setMapObj(map)
    } else {
      map.setView([coords.lat, coords.lng], 13)
      // Clear existing markers
      markersList.forEach(marker => map.removeLayer(marker))
    }

    const currentMarkers = []

    // User location marker
    const uMarker = window.L.marker([coords.lat, coords.lng]).addTo(map)
      .bindPopup("<b>Your Current Position</b>")
      .openPopup()
    currentMarkers.push(uMarker)

    // Query Overpass API (OSM free data lookup API)
    setIsSearching(true)
    const amenity = responderType === 'hospital' ? 'hospital' : 'police'
    const overpassUrl = `https://overpass-api.de/api/interpreter?data=[out:json][timeout:15];node(around:3000,${coords.lat},${coords.lng})[amenity=${amenity}];out;`

    fetch(overpassUrl)
      .then(res => res.json())
      .then(data => {
        setIsSearching(false)
        if (data && data.elements && data.elements.length > 0) {
          const places = data.elements.slice(0, 5).map(el => ({
            name: el.tags.name || (responderType === 'hospital' ? 'Local Medical Clinic' : 'Police Checkpost'),
            vicinity: el.tags['addr:street'] || el.tags['addr:full'] || 'Delhi',
            lat: el.lat,
            lon: el.lon,
            rating: (Math.random() * 0.8 + 4.1).toFixed(1) // simulated rating for standard UI format
          }))
          setNearbyResponders(places)

          // Add markers
          places.forEach((place) => {
            const pMarker = window.L.marker([place.lat, place.lon]).addTo(map)
              .bindPopup(`<b>${place.name}</b><br/>${place.vicinity}`)
            currentMarkers.push(pMarker)
          })
          setMarkersList(currentMarkers)
        } else {
          // Fallback demo data if overpass fails or returns empty in that geofence
          const mockData = responderType === 'hospital' 
            ? [
                { name: "Max Super Speciality Hospital", vicinity: "Press Enclave Road, Saket", rating: "4.6", lat: coords.lat + 0.01, lon: coords.lng + 0.005 },
                { name: "AIIMS Delhi Emergency Care", vicinity: "Ansari Nagar, New Delhi", rating: "4.8", lat: coords.lat - 0.008, lon: coords.lng - 0.01 }
              ]
            : [
                { name: "Police Station CP Section", vicinity: "Block A, Connaught Place", rating: "4.2", lat: coords.lat + 0.003, lon: coords.lng - 0.004 },
                { name: "Parliament Street Police Station", vicinity: "Sansad Marg, New Delhi", rating: "4.4", lat: coords.lat - 0.005, lon: coords.lng + 0.008 }
              ]

          setNearbyResponders(mockData)

          mockData.forEach(place => {
            const pMarker = window.L.marker([place.lat, place.lon]).addTo(map)
              .bindPopup(`<b>${place.name}</b><br/>${place.vicinity}`)
            currentMarkers.push(pMarker)
          })
          setMarkersList(currentMarkers)
        }
      })
      .catch(() => {
        setIsSearching(false)
        // Catch network failure and apply fallback list
        const mockData = responderType === 'hospital'
          ? [{ name: "Fortis Hospital Delhi", vicinity: "Vasant Kunj", rating: "4.5", lat: coords.lat + 0.012, lon: coords.lng - 0.006 }]
          : [{ name: "Lodhi Colony Police Division", vicinity: "Lodhi Road", rating: "4.1", lat: coords.lat - 0.009, lon: coords.lng + 0.011 }]
        
        setNearbyResponders(mockData)
        mockData.forEach(place => {
          const pMarker = window.L.marker([place.lat, place.lon]).addTo(map)
            .bindPopup(`<b>${place.name}</b><br/>${place.vicinity}`)
          currentMarkers.push(pMarker)
        })
        setMarkersList(currentMarkers)
      })
  }

  const handleDeclareEmergency = async () => {
    const dtid = localStorage.getItem('touristId') || 'DT-NOT-FOUND'
    const name = localStorage.getItem('touristName') || 'Anonymous Tourist'
    const lat = userLocation ? userLocation.lat : 28.6562
    const lng = userLocation ? userLocation.lng : 77.2410

    try {
      await addDoc(collection(db, 'alerts'), {
        id: `ALT${Math.floor(Math.random() * 900 + 100)}`,
        type: 'Emergency',
        typeClass: 'emergency',
        tourist: name,
        touristId: dtid,
        location: `GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        time: 'Just now',
        desc: `Declared [${situation}] emergency. Notes: ${customDesc || 'Immediate emergency team dispatch requested.'}`,
        status: 'High Priority',
        statusClass: 'status-high',
        timestamp: serverTimestamp()
      })
      alert(`Emergency successfully declared! Assisting team dispatched for situation: ${situation}`)
      setCustomDesc('')
    } catch (err) {
      console.error('Failed to log emergency:', err)
      alert('Network failure. Please dial emergency helpline (100) directly.')
    }
  }

  const handleQuickAction = (action) => {
    alert(`Action initiated: ${action}`)
  }

  return (
    <div className="emergency-page">
      <Navbar />

      <div className="container">
        {/* Tabs for navigation */}
        <div className="tabs">
          <div 
            className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`} 
            onClick={() => setActiveTab('dashboard')}
          >
            Emergency Dashboard
          </div>
          <div 
            className={`tab ${activeTab === 'lost-detail' ? 'active' : ''}`} 
            onClick={() => setActiveTab('lost-detail')}
          >
            Lost Emergency Detail
          </div>
          <div 
            className={`tab ${activeTab === 'response-center' ? 'active' : ''}`} 
            onClick={() => setActiveTab('response-center')}
          >
            Response Center
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="tab-content active" id="dashboard">
            <div className="dashboard-header">
              <h1>Emergency Dashboard</h1>
            </div>

            <div className="emergency-grid">
              {/* Safety Emergency Card */}
              <div className="emergency-card">
                <div className="emergency-header">
                  <div className="emergency-title">Safety Emergency</div>
                  <div className="emergency-id">ID: EMG002</div>
                </div>
                
                <div className="emergency-tourist">Maria Garcia</div>
                <div className="emergency-tourist-id">ID: DT2024002</div>
                
                <div className="emergency-location">
                  <i className="fas fa-map-marker-alt"></i>
                  <span>Old Delhi Market</span>
                </div>
                
                <div className="emergency-time">
                  <i className="fas fa-clock"></i>
                  <span>Time: {safetyTime} min ago</span>
                </div>
                
                <div className="emergency-description">
                  <h3>Description:</h3>
                  <p>Tourist reports harassment, feeling unsafe</p>
                </div>
                
                <div className="response-status">
                  <h3>Response Status:</h3>
                  <ul>
                    <li>Police dispatched</li>
                    <li>Local security contacted</li>
                  </ul>
                </div>
              </div>

              {/* Lost Emergency Card */}
              <div className="emergency-card">
                <div className="emergency-header">
                  <div className="emergency-title">Lost Emergency</div>
                  <div className="emergency-id">ID: EMG003</div>
                </div>
                
                <div className="emergency-tourist">Li Wei</div>
                <div className="emergency-tourist-id">ID: DT2024003</div>
                
                <div className="emergency-location">
                  <i className="fas fa-map-marker-alt"></i>
                  <span>Unknown - Last seen Connaught Place</span>
                </div>
                
                <div className="emergency-time">
                  <i className="fas fa-clock"></i>
                  <span>Time: {lostTime} hours ago</span>
                </div>
                
                <div className="emergency-description">
                  <h3>Description:</h3>
                  <p>Tourist missing for 3 hours, phone unreachable</p>
                </div>
                
                <div className="response-status">
                  <h3>Response Status:</h3>
                  <ul>
                    <li>Search team deployed</li>
                    <li>CCTV being reviewed</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="dashboard-header">
              <h2>Response Teams</h2>
            </div>

            <div className="response-teams">
              <div className="team-card">
                <div className="team-name">Alpha Unit</div>
                <div className="team-type">
                  <i className="fas fa-shield-alt"></i>
                  <span>Police • CP Station</span>
                </div>
                <div className={`team-eta ${alphaEta === 0 ? 'eta-0' : ''}`}>
                  {alphaEta === 0 ? 'ETA: 0 min' : `ETA: ${alphaEta} min`}
                </div>
              </div>
              
              <div className="team-card">
                <div className="team-name">Medical Team 1</div>
                <div className="team-type">
                  <i className="fas fa-ambulance"></i>
                  <span>Ambulance • AIMS</span>
                </div>
                <div className={`team-eta ${medicalEta === 0 ? 'eta-0' : ''}`}>
                  {medicalEta === 0 ? 'ETA: 0 min' : `ETA: ${medicalEta} min`}
                </div>
              </div>
              
              <div className="team-card">
                <div className="team-name">Bravo Unit</div>
                <div className="team-type">
                  <i className="fas fa-shield-alt"></i>
                  <span>Police • Red Fort</span>
                </div>
                <div className="team-card-eta team-eta eta-0">ETA: 0 min</div>
              </div>
              
              <div className="team-card">
                <div className="team-name">Tourist Support</div>
                <div className="team-type">
                  <i className="fas fa-headset"></i>
                  <span>Guide • Tourist Center</span>
                </div>
                <div className={`team-eta ${supportEta === 0 ? 'eta-0' : ''}`}>
                  {supportEta === 0 ? 'ETA: 0 min' : `ETA: ${supportEta} min`}
                </div>
              </div>
            </div>

            <div className="dashboard-header">
              <h2>Quick Actions</h2>
            </div>

            <div className="quick-actions">
              <button className="action-btn" onClick={() => handleQuickAction('Mass Emergency Alert')}>
                <i className="fas fa-broadcast-tower"></i>
                <span>Mass Emergency Alert</span>
              </button>
              <button className="action-btn" onClick={() => handleQuickAction('Emergency Map View')}>
                <i className="fas fa-map-marked-alt"></i>
                <span>Emergency Map View</span>
              </button>
              <button className="action-btn" onClick={() => handleQuickAction('Edit Response')}>
                <i className="fas fa-edit"></i>
                <span>Edit Response</span>
              </button>
            </div>
          </div>
        )}

        {/* Lost Emergency Detail Tab */}
        {activeTab === 'lost-detail' && (
          <div className="tab-content active" id="lost-detail">
            <div className="dashboard-header">
              <h1>Lost Emergency</h1>
              <div className="emergency-id">ID: EMG003</div>
            </div>

            <div className="emergency-card">
              <div className="emergency-tourist">Li Wei</div>
              <div className="emergency-tourist-id">ID: DT2024003</div>
              
              <div className="emergency-location">
                <i className="fas fa-map-marker-alt"></i>
                <span>Unknown - Last seen Connaught Place</span>
              </div>
              
              <div className="emergency-description">
                <h3>Description:</h3>
                <p>Tourist missing for 3 hours, phone unreachable</p>
              </div>
              
              <div className="response-status">
                <h3>Response Status:</h3>
                <ul>
                  <li>Search team deployed</li>
                  <li>CCTV being reviewed</li>
                </ul>
              </div>

              <div className="emergency-time">
                <i className="fas fa-clock"></i>
                <span>Time: {lostMinTime} min ago</span>
              </div>
              
              <div className="emergency-location">
                <i className="fas fa-map-pin"></i>
                <span>Coordinates: 28.6315, 77.2167</span>
              </div>
            </div>

            <div className="response-teams" style={{ marginTop: '20px' }}>
              <div className="team-card">
                <div className="team-name">Bravo Unit</div>
                <div className="team-type">
                  <i className="fas fa-shield-alt"></i>
                  <span>Police • Red Fort</span>
                </div>
                <div className="team-eta eta-0">ETA: 0 min</div>
                <div className="team-eta" style={{ marginTop: '10px', background: '#e0f2fe', cursor: 'pointer' }} onClick={() => alert('Dialing Bravo Unit...')}>
                  <i className="fas fa-phone"></i> Contact
                </div>
              </div>
              
              <div className="team-card">
                <div className="team-name">Tourist Support</div>
                <div className="team-type">
                  <i className="fas fa-headset"></i>
                  <span>Guide • Tourist Center</span>
                </div>
                <div className="team-eta">ETA: {supportEta} min</div>
              </div>
            </div>

            <div className="dashboard-header">
              <h2>Quick Actions</h2>
            </div>

            <div className="quick-actions">
              <button className="action-btn" onClick={() => handleQuickAction('Mass Emergency Alert')}>
                <i className="fas fa-broadcast-tower"></i>
                <span>Mass Emergency Alert</span>
              </button>
              <button className="action-btn" onClick={() => handleQuickAction('Emergency Map View')}>
                <i className="fas fa-map-marked-alt"></i>
                <span>Emergency Map View</span>
              </button>
              <button className="action-btn" onClick={() => handleQuickAction('Open Communication')}>
                <i className="fas fa-comments"></i>
                <span>Open Communication</span>
              </button>
              <button className="action-btn" onClick={() => handleQuickAction('System Status')}>
                <i className="fas fa-server"></i>
                <span>System Status</span>
              </button>
            </div>
          </div>
        )}

        {/* Response Center Tab */}
        {activeTab === 'response-center' && (
          <div className="tab-content active" id="response-center">
            <div className="erc-container">
              <div className="erc-header">
                <h1>Emergency Response Center</h1>
                <p>Critical incident management and emergency coordination</p>
              </div>

              {/* Google Maps Nearby emergency Search */}
              <div className="emergency-map-section">
                <h2>Nearby Responders Lookup</h2>
                <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                  <button 
                    className="action-btn" 
                    style={{ 
                      flex: 1, 
                      flexDirection: 'row', 
                      gap: '8px', 
                      background: responderType === 'hospital' ? '#fee2e2' : 'white',
                      borderColor: responderType === 'hospital' ? '#dc2626' : '#e2e8f0',
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                    onClick={() => setResponderType('hospital')}
                  >
                    <i className="fas fa-hospital" style={{ color: '#ef4444', margin: 0 }}></i>
                    <span style={{ color: '#ef4444' }}>Nearby Hospitals</span>
                  </button>
                  <button 
                    className="action-btn" 
                    style={{ 
                      flex: 1, 
                      flexDirection: 'row', 
                      gap: '8px', 
                      background: responderType === 'police' ? '#dbeafe' : 'white',
                      borderColor: responderType === 'police' ? '#2563eb' : '#e2e8f0',
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                    onClick={() => setResponderType('police')}
                  >
                    <i className="fas fa-shield-alt" style={{ color: '#2563eb', margin: 0 }}></i>
                    <span style={{ color: '#2563eb' }}>Nearby Police Stations</span>
                  </button>
                </div>

                <div ref={mapRef} className="emergency-map"></div>

                {isSearching ? (
                  <p style={{ textAlign: 'center', color: '#64748b' }}>Searching for nearest emergency units...</p>
                ) : nearbyResponders.length > 0 ? (
                  <table className="responders-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Address</th>
                        <th>Rating</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nearbyResponders.map((place, idx) => (
                        <tr key={idx}>
                          <td style={{ fontWeight: 600 }}>{place.name}</td>
                          <td>{place.vicinity}</td>
                          <td>{place.rating ? `${place.rating} ★` : 'No rating'}</td>
                          <td>
                            <span className="open-status-badge badge-open">Active 24/7</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ textAlign: 'center', color: '#64748b' }}>No nearby responders found. Expand search radius.</p>
                )}
              </div>

              <div className="dashboard-header">
                <h2>Active Emergencies</h2>
              </div>

              <div className="emergency-card">
                <div className="emergency-header">
                  <div className="emergency-title">Medical Emergency</div>
                  <div className="emergency-id">ID: EMG001</div>
                </div>
                
                <div className="emergency-tourist">John Smith</div>
                <div className="emergency-tourist-id">ID: DT2024001</div>
                
                <div className="emergency-location">
                  <i className="fas fa-map-marker-alt"></i>
                  <span>Red Fort, Delhi</span>
                </div>
                
                <div className="emergency-time">
                  <i className="fas fa-clock"></i>
                  <span>Time: 2 min ago</span>
                </div>
                
                <div className="emergency-location">
                  <i className="fas fa-map-pin"></i>
                  <span>Coordinates: 28.6562, 77.2410</span>
                </div>
                
                <div className="emergency-description">
                  <h3>Description:</h3>
                  <p>Tourist collapsed, unconscious, possible heart attack</p>
                </div>
                
                <div className="response-status">
                  <h3>Response Status:</h3>
                  <ul>
                    <li>✔ Ambulance dispatched</li>
                    <li>✔ Police unit en route</li>
                    <li>✔ Tourist guide contacted</li>
                  </ul>
                </div>
              </div>

              <div className="dashboard-header" style={{ marginTop: '30px' }}>
                <h2>Active Emergency Contacts</h2>
              </div>

              <div className="emergency-contacts">
                <div className="contact-card">
                  <h3>Police Emergency</h3>
                  <div className="number">100</div>
                </div>
                
                <div className="contact-card">
                  <h3>Medical Emergency</h3>
                  <div className="number">108</div>
                </div>
                
                <div className="contact-card">
                  <h3>Fire Emergency</h3>
                  <div className="number">101</div>
                </div>
                
                <div className="contact-card">
                  <h3>Tourist Helpline</h3>
                  <div className="number">1363</div>
                </div>
                
                <div className="contact-card">
                  <h3>Embassy Emergency</h3>
                  <div className="number">+91-11-2419-8000</div>
                </div>
              </div>

              <div className="declare-emergency-form" style={{ marginTop: '40px', padding: '30px', background: '#fee2e2', borderRadius: '12px', border: '1px solid #fecaca' }}>
                <h2 style={{ color: '#dc2626', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="fas fa-exclamation-triangle"></i> Declare Live Emergency Alert
                </h2>
                <p style={{ color: '#7f1d1d', fontSize: '14.5px', marginBottom: '20px' }}>
                  This will broadcast your GPS coordinates, verified Tourist ID, and situation type directly to the central police dashboard in real-time.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'left' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontWeight: 600, color: '#7f1d1d' }}>Select Emergency Type</label>
                    <select 
                      value={situation} 
                      onChange={(e) => setSituation(e.target.value)}
                      style={{ padding: '10px 15px', borderRadius: '8px', border: '1px solid #fca5a5', fontSize: '15px' }}
                    >
                      <option value="Medical">Medical Collapse / Illness</option>
                      <option value="Harassment">Harassment / Safety Risk</option>
                      <option value="Lost">Lost / Track Inactive</option>
                      <option value="Theft">Theft / Pickpocketing</option>
                      <option value="Other">Other Emergency Incident</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontWeight: 600, color: '#7f1d1d' }}>Additional Description (Optional)</label>
                    <textarea 
                      value={customDesc} 
                      onChange={(e) => setCustomDesc(e.target.value)}
                      placeholder="Add details like location marks, physical descriptions, or critical requests..."
                      rows="3"
                      style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #fca5a5', fontSize: '15px', fontFamily: 'inherit' }}
                    ></textarea>
                  </div>
                  <button 
                    className="declare-btn" 
                    onClick={handleDeclareEmergency}
                    style={{ background: '#ef4444', color: 'white', padding: '15px', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '16px', cursor: 'pointer', transition: 'background 0.2s', marginTop: '10px' }}
                  >
                    DECLARE EMERGENCY NOW
                  </button>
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
