import React, { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { db } from '../../firebase'
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore'
import './PoliceDash.css'

const eFIRTemplates = [
  {
    id: 'medical',
    icon: 'fa-heartbeat',
    color: '#ef4444',
    bg: '#fee2e2',
    title: 'Medical Emergency FIR',
    fields: ['Tourist ID', 'Location', 'Nature of Injury', 'Hospital Referred', 'Officer Name']
  },
  {
    id: 'assault',
    icon: 'fa-user-shield',
    color: '#f97316',
    bg: '#ffedd5',
    title: 'Assault / Harassment FIR',
    fields: ['Tourist ID', 'Suspect Description', 'Location', 'Witnesses', 'Evidence Available']
  },
  {
    id: 'theft',
    icon: 'fa-briefcase',
    color: '#8b5cf6',
    bg: '#ede9fe',
    title: 'Theft / Robbery FIR',
    fields: ['Tourist ID', 'Items Stolen', 'Estimated Value (₹)', 'Location', 'CCTV Available']
  },
  {
    id: 'missing',
    icon: 'fa-search',
    color: '#3b82f6',
    bg: '#dbeafe',
    title: 'Missing Tourist FIR',
    fields: ['Tourist ID', 'Last Seen Location', 'Last Seen Time', 'Description', 'Emergency Contact']
  },
  {
    id: 'accident',
    icon: 'fa-car-crash',
    color: '#eab308',
    bg: '#fef9c3',
    title: 'Road Accident FIR',
    fields: ['Tourist ID', 'Vehicle Number', 'Accident Location', 'Injuries', 'Hospital Referred']
  },
  {
    id: 'fire',
    icon: 'fa-fire',
    color: '#dc2626',
    bg: '#fee2e2',
    title: 'Fire / Disaster FIR',
    fields: ['Location', 'Type of Incident', 'People Affected', 'Fire Unit Called', 'Officer In-Charge']
  }
]

const quickSafetySteps = [
  {
    step: 1,
    icon: 'fa-id-card',
    color: '#3b82f6',
    bg: '#dbeafe',
    title: 'Enter Tourist ID',
    desc: 'Tourist enters their Digital Tourist ID (DTID) to authenticate and log their current session in the system.',
    action: 'Verify ID'
  },
  {
    step: 2,
    icon: 'fa-map-marker-alt',
    color: '#10b981',
    bg: '#d1fae5',
    title: 'Share GPS Location',
    desc: 'Tourist enables GPS location sharing so authorities can track their real-time position and geofence boundary status.',
    action: 'Enable GPS'
  },
  {
    step: 3,
    icon: 'fa-exclamation-triangle',
    color: '#f97316',
    bg: '#ffedd5',
    title: 'Assess the Situation',
    desc: 'Tourist selects the type of situation: Medical, Harassment, Lost, Theft, or Other emergency from the quick menu.',
    action: 'Select Situation'
  },
  {
    step: 4,
    icon: 'fa-bell',
    color: '#ef4444',
    bg: '#fee2e2',
    title: 'Declare Emergency',
    desc: 'System automatically alerts nearest police unit, sends location pin, and dispatches the appropriate emergency response team.',
    action: 'Declare Emergency'
  }
]

export default function PoliceDash() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedFIR, setSelectedFIR] = useState(null)
  const [firForm, setFirForm] = useState({})
  const [firSubmitted, setFirSubmitted] = useState(false)
  const [activeActions, setActiveActions] = useState(new Set())
  const [alerts, setAlerts] = useState([])

  // Subscribe to live emergency alerts from Firestore in real-time
  useEffect(() => {
    try {
      const q = query(collection(db, 'alerts'), orderBy('timestamp', 'desc'))
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = []
        snapshot.forEach((doc) => {
          const data = doc.data()
          list.push({
            id: data.id || 'ALT-UNK',
            type: data.type || 'Emergency',
            typeClass: data.typeClass || 'emergency',
            tourist: data.tourist || 'Anonymous',
            location: data.location || 'Unknown location',
            time: data.timestamp ? new Date(data.timestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
            desc: data.desc || 'Immediate response needed.',
            status: data.status || 'High Priority',
            statusClass: data.statusClass || 'status-high'
          })
        })
        setAlerts(list.length > 0 ? list : [
          {
            id: "ALT001",
            type: "Emergency",
            typeClass: "emergency",
            tourist: "John Smith",
            location: "Red Fort, Delhi",
            time: "2 min ago",
            desc: "Tourist collapsed, unconscious, possible heart attack. Emergency ambulance and local police dispatched.",
            status: "High Priority",
            statusClass: "status-high"
          },
          {
            id: "ALT002",
            type: "General Alert",
            typeClass: "general",
            tourist: "Maria Garcia",
            location: "Old Delhi Market",
            time: "8 min ago",
            desc: "Tourist reports harassment. Local police patrol dispatched. CCTV coverage monitoring active.",
            status: "Medium Priority",
            statusClass: "status-medium"
          },
          {
            id: "ALT003",
            type: "Anomaly Alert",
            typeClass: "anomaly",
            tourist: "Li Wei",
            location: "Unknown - Last seen Connaught Place",
            time: "3 hours ago",
            desc: "Tourist missing. GPS tracker inactive. Search team deployed and CCTV coverage being reviewed.",
            status: "Low Priority",
            statusClass: "status-low"
          }
        ])
      }, (err) => {
        console.warn('Firestore alerts subscription failed, using mock data:', err)
        loadMockAlerts()
      })
      return () => unsubscribe()
    } catch (err) {
      console.warn('Firebase init error, using mock data:', err)
      loadMockAlerts()
    }
  }, [])

  const loadMockAlerts = () => {
    setAlerts([
      {
        id: "ALT001",
        type: "Emergency",
        typeClass: "emergency",
        tourist: "John Smith",
        location: "Red Fort, Delhi",
        time: "2 min ago",
        desc: "Tourist collapsed, unconscious, possible heart attack. Emergency ambulance and local police dispatched.",
        status: "High Priority",
        statusClass: "status-high"
      },
      {
        id: "ALT002",
        type: "General Alert",
        typeClass: "general",
        tourist: "Maria Garcia",
        location: "Old Delhi Market",
        time: "8 min ago",
        desc: "Tourist reports harassment. Local police patrol dispatched. CCTV coverage monitoring active.",
        status: "Medium Priority",
        statusClass: "status-medium"
      },
      {
        id: "ALT003",
        type: "Anomaly Alert",
        typeClass: "anomaly",
        tourist: "Li Wei",
        location: "Unknown - Last seen Connaught Place",
        time: "3 hours ago",
        desc: "Tourist missing. GPS tracker inactive. Search team deployed and CCTV coverage being reviewed.",
        status: "Low Priority",
        statusClass: "status-low"
      }
    ])
  }

  useEffect(() => {
    if (localStorage.getItem('policeLoggedIn') === 'true') {
      setIsLoggedIn(true)
    }
  }, [])

  const handleLogin = (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      alert('Please enter both username and password')
      return
    }

    if (username.trim() === 'admin' && password.trim() === 'police123') {
      setIsAuthenticating(true)
      setTimeout(() => {
        localStorage.setItem('policeLoggedIn', 'true')
        setIsLoggedIn(true)
        setIsAuthenticating(false)
      }, 1500)
    } else {
      alert('Invalid credentials. Please try again.\n\nFor demo purposes, use:\nUsername: admin\nPassword: police123')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('policeLoggedIn')
    setIsLoggedIn(false)
    setUsername('')
    setPassword('')
  }

  const toggleAction = (actionId) => {
    setActiveActions(prev => {
      const next = new Set(prev)
      if (next.has(actionId)) {
        next.delete(actionId)
      } else {
        next.add(actionId)
      }
      return next
    })
  }

  const handleOfficerContact = (name) => {
    alert(`Contacting ${name}...`)
  }

  const handleOfficerViewCases = (name) => {
    alert(`Viewing cases for ${name}...`)
  }

  const openFIRForm = (tpl) => {
    setSelectedFIR(tpl)
    const initialForm = {}
    tpl.fields.forEach(f => { initialForm[f] = '' })
    setFirForm(initialForm)
    setFirSubmitted(false)
  }

  const handleFIRSubmit = (e) => {
    e.preventDefault()
    setFirSubmitted(true)
    setTimeout(() => {
      setFirSubmitted(false)
      setSelectedFIR(null)
    }, 2500)
  }



  const officers = [
    {
      name: "Inspector Sharma",
      status: "Available",
      statusClass: "status-available",
      details: "Station: Connaught Place",
      cases: "Active cases: 2"
    },
    {
      name: "Sub-Inspector Verma",
      status: "Busy",
      statusClass: "status-busy",
      details: "Station: Old Delhi Market",
      cases: "Active cases: 5"
    },
    {
      name: "Constable Kumar",
      status: "On Case",
      statusClass: "status-on-case",
      details: "Station: Red Fort",
      cases: "Active cases: 1"
    }
  ]

  const policeActions = [
    {
      id: "geofence",
      label: "Deploy Geofence Patrols",
      title: "Geofence Patrols Deployed",
      desc: "Active police patrols dispatched to geofenced borders of all verified tourist destinations. Real-time response teams on standby."
    },
    {
      id: "escort",
      label: "Activate Tourist Escort Service",
      title: "Tourist Escort Service Active",
      desc: "Tourist escort service enabled for high-risk routes. Tourists can request police escort through the mobile safety app."
    },
    {
      id: "cctv",
      label: "Enable High-Alert CCTV Monitoring",
      title: "High-Alert CCTV Monitoring Active",
      desc: "High-alert CCTV monitoring enabled for all active incident zones. AI cameras active for facial recognition and anomaly detection."
    }
  ]

  return (
    <div className="police-dash-page">
      {!isLoggedIn ? (
        <div className="login-container" id="login-container">
          <div className="login-card">
            <div className="login-header">
              <div className="login-icon">
                <i className="fas fa-shield-alt"></i>
              </div>
              <h1 className="login-title">Police Control Dashboard</h1>
              <p className="login-subtitle">Enter your credentials to access the police control dashboard</p>
            </div>

            <form onSubmit={handleLogin}>
              <div className="login-input">
                <label className="input-label">Username</label>
                <input 
                  type="text" 
                  className="input-field" 
                  id="username" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  disabled={isAuthenticating}
                />
              </div>

              <div className="login-input">
                <label className="input-label">Password</label>
                <input 
                  type="password" 
                  className="input-field" 
                  id="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={isAuthenticating}
                />
              </div>

              <button type="submit" className="login-btn" id="login-btn" disabled={isAuthenticating}>
                {isAuthenticating ? (
                  <>
                    <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> Authenticating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-lock" style={{ marginRight: '8px' }}></i> Login to Dashboard
                  </>
                )}
              </button>
            </form>

            <div className="login-info">
              <div className="info-title">
                <i className="fas fa-info-circle"></i> Login Information
              </div>
              <p className="info-text">
                For demonstration purposes, use:<br />
                Username: <strong>admin</strong><br />
                Password: <strong>police123</strong>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="dashboard-content" id="dashboard-content">
          <Navbar showLogout={true} onLogout={handleLogout} />

          <div className="container">
            <div className="dashboard-header">
              <h1>Police Control Dashboard</h1>
              <p>Real-time monitoring and emergency response coordination</p>
            </div>

            {/* Dashboard Tabs */}
            <div className="pd-tabs">
              <button
                className={`pd-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                <i className="fas fa-tachometer-alt"></i> Live Dashboard
              </button>
              <button
                className={`pd-tab ${activeTab === 'efir' ? 'active' : ''}`}
                onClick={() => setActiveTab('efir')}
              >
                <i className="fas fa-file-alt"></i> e-FIR Filing System
              </button>
              <button
                className={`pd-tab ${activeTab === 'safety' ? 'active' : ''}`}
                onClick={() => setActiveTab('safety')}
              >
                <i className="fas fa-shield-alt"></i> Quick Safety Steps
              </button>
            </div>

            {/* === LIVE DASHBOARD TAB === */}
            {activeTab === 'dashboard' && (
              <div className="dashboard-grid">
                <div>
                  <div className="alerts-section">
                    <div className="section-header">
                      <h2>Active Alerts &amp; Emergency Response</h2>
                    </div>

                    {alerts.map((alert, idx) => (
                      <div key={idx} className="alert-card">
                        <div className="alert-header">
                          <span className="alert-id">ID: {alert.id}</span>
                          <span className={`alert-type ${alert.typeClass}`}>{alert.type}</span>
                        </div>
                        
                        <div className="alert-tourist">{alert.tourist}</div>
                        <div className="alert-location">
                          <i className="fas fa-map-marker-alt"></i>
                          <span>{alert.location}</span>
                        </div>
                        
                        <div className="alert-time">
                          <i className="fas fa-clock"></i>
                          <span>{alert.time}</span>
                        </div>
                        
                        <p className="alert-description">{alert.desc}</p>
                        
                        <span className={`alert-status ${alert.statusClass}`}>{alert.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="officers-section">
                    <div className="section-header">
                      <h2>On-Duty Officers</h2>
                    </div>

                    {officers.map((officer, idx) => (
                      <div key={idx} className="officer-card">
                        <div className="officer-header">
                          <span className="officer-name">{officer.name}</span>
                          <span className={`officer-status ${officer.statusClass}`}>{officer.status}</span>
                        </div>
                        <div className="officer-details">{officer.details}</div>
                        <div className="officer-cases">{officer.cases}</div>
                        <div className="officer-actions">
                          <button className="action-btn-police contact-btn" onClick={() => handleOfficerContact(officer.name)}>Contact</button>
                          <button className="action-btn-police case-btn" onClick={() => handleOfficerViewCases(officer.name)}>Cases</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* === e-FIR FILING SYSTEM TAB === */}
            {activeTab === 'efir' && (
              <div className="efir-dashboard">
                <div className="efir-header">
                  <h2><i className="fas fa-file-alt"></i> e-FIR Filing System</h2>
                  <p>Select an incident type to file a digital First Information Report instantly</p>
                </div>

                {!selectedFIR ? (
                  <div className="efir-grid">
                    {eFIRTemplates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="efir-card"
                        style={{ borderTop: `4px solid ${tpl.color}` }}
                        onClick={() => openFIRForm(tpl)}
                      >
                        <div className="efir-icon" style={{ background: tpl.bg, color: tpl.color }}>
                          <i className={`fas ${tpl.icon}`}></i>
                        </div>
                        <h3 style={{ color: tpl.color }}>{tpl.title}</h3>
                        <p>Click to file an e-FIR for this incident type with pre-filled fields</p>
                        <button className="efir-btn" style={{ background: tpl.color }}>
                          <i className="fas fa-plus"></i> File FIR
                        </button>
                      </div>
                    ))}
                  </div>
                ) : firSubmitted ? (
                  <div className="efir-success">
                    <div className="success-icon"><i className="fas fa-check-circle"></i></div>
                    <h2>e-FIR Successfully Filed!</h2>
                    <p>FIR has been registered and assigned to the nearest available officer. A confirmation will be sent to the tourist's registered contact.</p>
                  </div>
                ) : (
                  <div className="efir-form-container">
                    <button className="efir-back-btn" onClick={() => setSelectedFIR(null)}>
                      <i className="fas fa-arrow-left"></i> Back to Templates
                    </button>
                    <div className="efir-form-header" style={{ background: selectedFIR.bg, color: selectedFIR.color }}>
                      <i className={`fas ${selectedFIR.icon} fa-2x`}></i>
                      <h2>{selectedFIR.title}</h2>
                    </div>
                    <form className="efir-form" onSubmit={handleFIRSubmit}>
                      {selectedFIR.fields.map((field) => (
                        <div className="efir-form-group" key={field}>
                          <label>{field}</label>
                          <input
                            type="text"
                            value={firForm[field] || ''}
                            onChange={(e) => setFirForm(prev => ({ ...prev, [field]: e.target.value }))}
                            placeholder={`Enter ${field.toLowerCase()}...`}
                            required
                          />
                        </div>
                      ))}
                      <div className="efir-form-group">
                        <label>Additional Notes</label>
                        <textarea placeholder="Describe the incident in detail..." rows={4}></textarea>
                      </div>
                      <button type="submit" className="efir-submit-btn" style={{ background: selectedFIR.color }}>
                        <i className="fas fa-paper-plane"></i> Submit e-FIR
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* === QUICK SAFETY STEPS TAB === */}
            {activeTab === 'safety' && (
              <div className="safety-steps-dashboard">
                <div className="efir-header">
                  <h2><i className="fas fa-shield-alt"></i> Quick Safety Steps</h2>
                  <p>Step-by-step emergency protocol for tourists — from identification to emergency declaration</p>
                </div>

                <div className="safety-steps-grid">
                  {quickSafetySteps.map((step, idx) => (
                    <div key={idx} className="safety-step-card" style={{ borderTop: `4px solid ${step.color}` }}>
                      <div className="step-num" style={{ background: step.bg, color: step.color }}>
                        Step {step.step}
                      </div>
                      <div className="step-icon-wrap" style={{ background: step.bg, color: step.color }}>
                        <i className={`fas ${step.icon}`}></i>
                      </div>
                      <h3 style={{ color: step.color }}>{step.title}</h3>
                      <p>{step.desc}</p>
                      <button className="step-action-btn" style={{ background: step.color }}>
                        <i className="fas fa-arrow-right"></i> {step.action}
                      </button>
                      {idx < quickSafetySteps.length - 1 && (
                        <div className="step-arrow">↓</div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="safety-actions-section">
                  <div className="section-header">
                    <h2>Police Quick Actions</h2>
                  </div>
                  <ul className="quick-actions-list">
                    {policeActions.map((act) => (
                      <li 
                        key={act.id} 
                        className={`action-item ${activeActions.has(act.id) ? 'active' : ''}`}
                        onClick={() => toggleAction(act.id)}
                      >
                        <div className="action-item-header">
                          <input 
                            type="checkbox" 
                            className="action-checkbox" 
                            checked={activeActions.has(act.id)}
                            readOnly 
                          />
                          <span className="action-label">{act.label}</span>
                        </div>
                        <div className="action-content" onClick={(e) => e.stopPropagation()}>
                          <h3>{act.title}</h3>
                          <p>{act.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
          
          <Footer />
        </div>
      )}
    </div>
  )
}
