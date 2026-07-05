import React, { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import './AddPlace.css'

export default function AddPlace() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [activeSection, setActiveSection] = useState('dashboard')

  // Forms state
  const [placeName, setPlaceName] = useState('')
  const [placeDescription, setPlaceDescription] = useState('')
  const [placeCategory, setPlaceCategory] = useState('Historical')
  const [riskLevel, setRiskLevel] = useState('Low')

  const [guideName, setGuideName] = useState('')
  const [guidePhone, setGuidePhone] = useState('')
  const [guideLanguages, setGuideLanguages] = useState('')
  const [guideExperience, setGuideExperience] = useState('')
  const [guidePlace, setGuidePlace] = useState('')

  const [transportType, setTransportType] = useState('Taxi')
  const [serviceName, setServiceName] = useState('')
  const [routeDescription, setRouteDescription] = useState('')
  const [contactDetails, setContactDetails] = useState('')
  const [fare, setFare] = useState('')
  const [transportPlace, setTransportPlace] = useState('')

  // Data storage state
  const [placesList, setPlacesList] = useState([])
  const [guidesList, setGuidesList] = useState([])
  const [transportsList, setTransportsList] = useState([])

  useEffect(() => {
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
      setIsLoggedIn(true)
    }
  }, [])

  const handleLogin = (e) => {
    e.preventDefault()
    if (username === 'admin' && password === 'admin123') {
      sessionStorage.setItem('isLoggedIn', 'true')
      setIsLoggedIn(true)
      setActiveSection('dashboard')
    } else {
      alert('Invalid credentials. Please use admin/admin123')
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('isLoggedIn')
    setIsLoggedIn(false)
    setUsername('')
    setPassword('')
  }

  const handleAddPlace = (e) => {
    e.preventDefault()
    const newPlace = {
      name: placeName,
      description: placeDescription,
      category: placeCategory,
      riskLevel: riskLevel
    }
    setPlacesList(prev => [...prev, newPlace])
    setPlaceName('')
    setPlaceDescription('')
    alert('Tourist place added successfully!')
  }

  const handleAddGuide = (e) => {
    e.preventDefault()
    const newGuide = {
      name: guideName,
      phone: guidePhone,
      languages: guideLanguages,
      experience: guideExperience,
      assignedPlace: guidePlace
    }
    setGuidesList(prev => [...prev, newGuide])
    setGuideName('')
    setGuidePhone('')
    setGuideLanguages('')
    setGuideExperience('')
    setGuidePlace('')
    alert('Guide added successfully!')
  }

  const handleAddTransport = (e) => {
    e.preventDefault()
    const newTransport = {
      type: transportType,
      serviceName: serviceName,
      route: routeDescription,
      contact: contactDetails,
      fare: fare,
      destination: transportPlace
    }
    setTransportsList(prev => [...prev, newTransport])
    setServiceName('')
    setRouteDescription('')
    setContactDetails('')
    setFare('')
    setTransportPlace('')
    alert('Transport option added successfully!')
  }

  const deletePlace = (name) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      setPlacesList(prev => prev.filter(p => p.name !== name))
    }
  }

  const deleteGuide = (name) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      setGuidesList(prev => prev.filter(g => g.name !== name))
    }
  }

  const deleteTransport = (name) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      setTransportsList(prev => prev.filter(t => t.serviceName !== name))
    }
  }

  const handleEdit = (type, name) => {
    alert(`Edit functionality for ${type} "${name}" would be implemented here.`)
  }

  return (
    <div className="add-place-page">
      <Navbar showLogout={isLoggedIn} onLogout={handleLogout} />

      {!isLoggedIn ? (
        <div className="container login-container" id="loginSection">
          <div className="login-card">
            <h2>Admin Portal Login</h2>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input 
                  type="text" 
                  id="username" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username" 
                  required 
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input 
                  type="password" 
                  id="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password" 
                  required 
                />
              </div>
              <div className="credentials-note">
                <p><strong>Demo Credentials:</strong></p>
                <p>Username: admin</p>
                <p>Password: admin123</p>
              </div>
              <button type="submit" className="btn btn-block">Login</button>
            </form>
          </div>
        </div>
      ) : (
        <div className="container">
          <div className="dashboard-header">
            <h1>Admin Dashboard</h1>
            <div className="admin-info">
              <i className="fas fa-user-cog"></i>
              <span>Logged in as: <strong>Admin</strong></span>
            </div>
          </div>

          <div className="admin-links">
            <button 
              className={`admin-link-btn ${activeSection === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveSection('dashboard')}
            >
              Overview
            </button>
            <button 
              className={`admin-link-btn ${activeSection === 'places' ? 'active' : ''}`}
              onClick={() => setActiveSection('places')}
            >
              Manage Places
            </button>
            <button 
              className={`admin-link-btn ${activeSection === 'guides' ? 'active' : ''}`}
              onClick={() => setActiveSection('guides')}
            >
              Manage Guides
            </button>
            <button 
              className={`admin-link-btn ${activeSection === 'transport' ? 'active' : ''}`}
              onClick={() => setActiveSection('transport')}
            >
              Manage Transport
            </button>
          </div>

          {/* Overview / Forms Dashboard */}
          {activeSection === 'dashboard' && (
            <div className="cards-grid">
              {/* Add Tourist Place */}
              <div className="card">
                <div className="card-header">
                  <i className="fas fa-map-marker-alt"></i> Add Tourist Place
                </div>
                <div className="card-body">
                  <form onSubmit={handleAddPlace}>
                    <div className="form-group">
                      <label>Place Name</label>
                      <input 
                        type="text" 
                        value={placeName} 
                        onChange={(e) => setPlaceName(e.target.value)}
                        placeholder="e.g. Red Fort" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <textarea 
                        value={placeDescription} 
                        onChange={(e) => setPlaceDescription(e.target.value)}
                        placeholder="Enter description" 
                        rows="3" 
                        required
                      ></textarea>
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <select value={placeCategory} onChange={(e) => setPlaceCategory(e.target.value)}>
                        <option value="Historical">Historical</option>
                        <option value="Nature">Nature</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Adventure">Adventure</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Risk Level</label>
                      <select value={riskLevel} onChange={(e) => setRiskLevel(e.target.value)}>
                        <option value="Low">Low Risk</option>
                        <option value="Medium">Medium Risk</option>
                        <option value="High">High Risk</option>
                      </select>
                    </div>
                    <button type="submit" className="btn btn-block">
                      <i className="fas fa-plus"></i> Add Place
                    </button>
                  </form>
                </div>
              </div>

              {/* Add Guide */}
              <div className="card">
                <div className="card-header">
                  <i className="fas fa-user-tie"></i> Add Verified Guide
                </div>
                <div className="card-body">
                  <form onSubmit={handleAddGuide}>
                    <div className="form-group">
                      <label>Guide Name</label>
                      <input 
                        type="text" 
                        value={guideName} 
                        onChange={(e) => setGuideName(e.target.value)}
                        placeholder="e.g. Amit Patel" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input 
                        type="tel" 
                        value={guidePhone} 
                        onChange={(e) => setGuidePhone(e.target.value)}
                        placeholder="e.g. +91 XXXXXXXXXX" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Languages (comma separated)</label>
                      <input 
                        type="text" 
                        value={guideLanguages} 
                        onChange={(e) => setGuideLanguages(e.target.value)}
                        placeholder="e.g. English, Hindi, Spanish" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Experience (Years)</label>
                      <input 
                        type="number" 
                        value={guideExperience} 
                        onChange={(e) => setGuideExperience(e.target.value)}
                        placeholder="e.g. 5" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Assigned Place</label>
                      <select value={guidePlace} onChange={(e) => setGuidePlace(e.target.value)}>
                        <option value="">Select place (optional)</option>
                        {placesList.map((p, idx) => (
                          <option key={idx} value={p.name}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" className="btn btn-block">
                      <i className="fas fa-user-plus"></i> Add Guide
                    </button>
                  </form>
                </div>
              </div>

              {/* Add Transport */}
              <div className="card">
                <div className="card-header">
                  <i className="fas fa-bus"></i> Add Transport Option
                </div>
                <div className="card-body">
                  <form onSubmit={handleAddTransport}>
                    <div className="form-group">
                      <label>Transport Type</label>
                      <select value={transportType} onChange={(e) => setTransportType(e.target.value)}>
                        <option value="Taxi">Safety Taxi</option>
                        <option value="Bus">Tourist Bus</option>
                        <option value="Auto">Smart Auto</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Service Name</label>
                      <input 
                        type="text" 
                        value={serviceName} 
                        onChange={(e) => setServiceName(e.target.value)}
                        placeholder="e.g. SafeRide Cabs" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Route Description</label>
                      <input 
                        type="text" 
                        value={routeDescription} 
                        onChange={(e) => setRouteDescription(e.target.value)}
                        placeholder="e.g. Red Fort to India Gate" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Contact Details</label>
                      <input 
                        type="text" 
                        value={contactDetails} 
                        onChange={(e) => setContactDetails(e.target.value)}
                        placeholder="e.g. +91 98765 XXXXX" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Fare (₹)</label>
                      <input 
                        type="number" 
                        value={fare} 
                        onChange={(e) => setFare(e.target.value)}
                        placeholder="e.g. 150" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Destination Connection</label>
                      <select value={transportPlace} onChange={(e) => setTransportPlace(e.target.value)}>
                        <option value="">Select destination (optional)</option>
                        {placesList.map((p, idx) => (
                          <option key={idx} value={p.name}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" className="btn btn-block">
                      <i className="fas fa-plus"></i> Add Transport
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Places Section */}
          {activeSection === 'places' && (
            <div className="section active">
              <h2>Registered Tourist Places</h2>
              {placesList.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-map-marked-alt"></i>
                  <p>No tourist places registered yet. Use the Overview form to add some.</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Risk Level</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {placesList.map((place, idx) => (
                      <tr key={idx}>
                        <td>{place.name}</td>
                        <td>{place.category}</td>
                        <td>{place.riskLevel}</td>
                        <td>
                          <button className="btn" style={{ marginRight: '8px' }} onClick={() => handleEdit('Place', place.name)}>
                            <i className="fas fa-edit"></i> Edit
                          </button>
                          <button className="btn" style={{ background: '#ef4444' }} onClick={() => deletePlace(place.name)}>
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Guides Section */}
          {activeSection === 'guides' && (
            <div className="section active">
              <h2>Registered Safety Guides</h2>
              {guidesList.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-user-slash"></i>
                  <p>No tourist guides registered yet. Use the Overview form to add some.</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Languages</th>
                      <th>Experience</th>
                      <th>Assigned Place</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guidesList.map((guide, idx) => (
                      <tr key={idx}>
                        <td>{guide.name}</td>
                        <td>{guide.phone}</td>
                        <td>{guide.languages}</td>
                        <td>{guide.experience} years</td>
                        <td>{guide.assignedPlace || 'Not assigned'}</td>
                        <td>
                          <button className="btn" style={{ marginRight: '8px' }} onClick={() => handleEdit('Guide', guide.name)}>
                            <i className="fas fa-edit"></i> Edit
                          </button>
                          <button className="btn" style={{ background: '#ef4444' }} onClick={() => deleteGuide(guide.name)}>
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Transport Section */}
          {activeSection === 'transport' && (
            <div className="section active">
              <h2>Registered Transport Services</h2>
              {transportsList.length === 0 ? (
                <div className="empty-state">
                  <i className="fas fa-bus-slash"></i>
                  <p>No transport options registered yet. Use the Overview form to add some.</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Service Name</th>
                      <th>Route</th>
                      <th>Contact</th>
                      <th>Fare</th>
                      <th>Destination</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transportsList.map((trans, idx) => (
                      <tr key={idx}>
                        <td>{trans.type}</td>
                        <td>{trans.serviceName}</td>
                        <td>{trans.route}</td>
                        <td>{trans.contact}</td>
                        <td>₹{trans.fare}</td>
                        <td>{trans.destination || 'Not specified'}</td>
                        <td>
                          <button className="btn" style={{ marginRight: '8px' }} onClick={() => handleEdit('Transport', trans.serviceName)}>
                            <i className="fas fa-edit"></i> Edit
                          </button>
                          <button className="btn" style={{ background: '#ef4444' }} onClick={() => deleteTransport(trans.serviceName)}>
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}

      <Footer />
    </div>
  )
}
