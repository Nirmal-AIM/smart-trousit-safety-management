import React, { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import './MobileInterface.css'

export default function MobileInterface() {
  const [appState, setAppState] = useState('landing') // landing, home, emergency, visits
  const [isOpenLoading, setIsOpenLoading] = useState(false)
  const [safetyScore, setSafetyScore] = useState(87)

  // Simulate safety score updates every 30s
  useEffect(() => {
    const interval = setInterval(() => {
      setSafetyScore(prev => {
        const change = Math.random() > 0.5 ? 2 : -2
        let nextScore = prev + change
        nextScore = Math.max(70, Math.min(95, nextScore))
        return nextScore
      })
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleOpenApp = () => {
    setIsOpenLoading(true)
    setTimeout(() => {
      alert('Tourist Safety App is opening...')
      setAppState('home')
      setIsOpenLoading(false)
    }, 1500)
  }

  const handleCallEmergency = () => {
    alert('Calling emergency service...')
  }

  const handlePanicClick = () => {
    alert('SOS EMERGENCY TRIGGERED! Local authorities notified and GPS coordinates sent.')
  }

  const handleTabClick = (tab) => {
    if (tab === 'home') {
      setAppState('home')
    } else if (tab === 'visits') {
      setAppState('visits')
    } else if (tab === 'map') {
      alert('Map view would open here')
    } else if (tab === 'help') {
      alert('Help resources would be shown here')
    } else if (tab === 'report') {
      alert('Incident reporting would open here')
    }
  }

  const visits = [
    { name: "Red Fort", status: "Verified Safe" },
    { name: "India Gate", status: "Verified Safe" },
    { name: "Chandni Chowk", status: "Moderate Risk Alert" }
  ]

  const appFeatures = [
    {
      icon: "fa-lock",
      title: "Real-time Tracking",
      desc: "Continuous location sharing with emergency services and selected emergency contacts."
    },
    {
      icon: "fa-bell",
      title: "Geofencing Alerts",
      desc: "Automatic alerts when crossing into unauthorized or high-risk safety perimeters."
    },
    {
      icon: "fa-exclamation-triangle",
      title: "Panic Button",
      desc: "Instant one-touch trigger that sends SMS alerts, coordinates, and starts emergency recording."
    },
    {
      icon: "fa-street-view",
      title: "Safe Route Guide",
      desc: "Get directions that avoid high-risk areas and unsafe routes"
    }
  ]

  return (
    <div className="mobile-interface-page">
      <Navbar />

      <div className="container">
        <div className="showcase">
          <div className="showcase-info">
            <h1>Simulated Mobile Application</h1>
            <p>
              Experience our safety application in real-time. Use the interactive mockup on the right to navigate 
              features, trigger simulated SOS panic alerts, view active visits, and monitor safety scoring.
            </p>

            <div className="features-list-showcase">
              {appFeatures.map((feat, idx) => (
                <div key={idx} className="feature">
                  <div className="feature-icon">
                    <i className={`fas ${feat.icon}`}></i>
                  </div>
                  <div className="feature-title">{feat.title}</div>
                  <div className="feature-desc">{feat.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="phone-showcase">
            <div className="phone-container">
              <div className="phone-notch"></div>
              <div className="phone-screen">
                
                {/* Landing Screen */}
                {appState === 'landing' && (
                  <div className="page active app-landing">
                    <div className="landing-icon">
                      <i className="fas fa-shield-alt"></i>
                    </div>
                    <div className="landing-title">Tourist Safety</div>
                    <div className="landing-desc">Government of India Safety Initiative</div>
                    <button className="open-app-btn" onClick={handleOpenApp} disabled={isOpenLoading}>
                      {isOpenLoading ? (
                        <>
                          <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> Opening App...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-mobile-alt" style={{ marginRight: '8px' }}></i> Open Mobile App
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Home / Safety Dashboard */}
                {appState === 'home' && (
                  <div className="page active">
                    <div className="app-header">
                      <h3>Safety Dashboard</h3>
                      <i className="fas fa-cog" style={{ cursor: 'pointer' }} onClick={() => alert('Settings would open here')}></i>
                    </div>
                    <div className="app-content">
                      <div className="safety-score-widget">
                        <div className="widget-title">Live Safety Score</div>
                        <div className="score-value">{safetyScore}%</div>
                        <div className="score-status">Current area: High Safety Profile</div>
                      </div>

                      <div className="action-buttons">
                        <div className="action-btn-sim emergency" onClick={() => setAppState('emergency')}>
                          <i className="fas fa-exclamation-triangle"></i>
                          <h4>SOS Trigger</h4>
                        </div>
                        <div className="action-btn-sim" onClick={handleCallEmergency}>
                          <i className="fas fa-phone-alt"></i>
                          <h4>Call Police</h4>
                        </div>
                        <div className="action-btn-sim" onClick={() => handleTabClick('visits')}>
                          <i className="fas fa-history"></i>
                          <h4>My Visits</h4>
                        </div>
                        <div className="action-btn-sim" onClick={() => handleTabClick('map')}>
                          <i className="fas fa-map-marked-alt"></i>
                          <h4>Map View</h4>
                        </div>
                      </div>
                    </div>
                    <div className="app-footer">
                      <div className="nav-tab active" onClick={() => handleTabClick('home')}>
                        <i className="fas fa-home"></i>
                        <span>Home</span>
                      </div>
                      <div className="nav-tab" onClick={() => handleTabClick('visits')}>
                        <i className="fas fa-info-circle"></i>
                        <span>Info</span>
                      </div>
                      <div className="nav-tab" onClick={() => handleTabClick('map')}>
                        <i className="fas fa-map"></i>
                        <span>Map</span>
                      </div>
                      <div className="nav-tab" onClick={() => handleTabClick('help')}>
                        <i className="fas fa-question"></i>
                        <span>Help</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Emergency SOS View */}
                {appState === 'emergency' && (
                  <div className="page active">
                    <div className="app-header emergency-header-view">
                      <h3>Emergency SOS Mode</h3>
                      <i className="fas fa-times" style={{ cursor: 'pointer' }} onClick={() => setAppState('home')}></i>
                    </div>
                    <div className="panic-btn-container">
                      <button className="panic-btn" onClick={handlePanicClick}>SOS</button>
                      <div className="panic-label">Press SOS for 3 seconds</div>
                      <p className="panic-desc">Instantly alerts police command room and broadcasts your current GPS location.</p>
                      
                      <button className="emergency-call-btn" onClick={handleCallEmergency}>
                        <i className="fas fa-phone"></i> Call helpline: 112
                      </button>
                    </div>
                  </div>
                )}

                {/* Visits List / Info View */}
                {appState === 'visits' && (
                  <div className="page active">
                    <div className="app-header">
                      <h3>Visits & Info</h3>
                      <i className="fas fa-arrow-left" style={{ cursor: 'pointer' }} onClick={() => setAppState('home')}></i>
                    </div>
                    <div className="app-content">
                      <div className="visits-section-title">Verified Destinations visited</div>
                      <div className="visits-list">
                        {visits.map((vis, idx) => (
                          <div key={idx} className="visit-item">
                            <div className="visit-info">
                              <div className="visit-name">{vis.name}</div>
                              <div className="visit-status">{vis.status}</div>
                            </div>
                            <div className="visit-icon">
                              <i className="fas fa-shield-alt"></i>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="app-footer">
                      <div className="nav-tab" onClick={() => handleTabClick('home')}>
                        <i className="fas fa-home"></i>
                        <span>Home</span>
                      </div>
                      <div className="nav-tab active" onClick={() => handleTabClick('visits')}>
                        <i className="fas fa-info-circle"></i>
                        <span>Info</span>
                      </div>
                      <div className="nav-tab" onClick={() => handleTabClick('map')}>
                        <i className="fas fa-map"></i>
                        <span>Map</span>
                      </div>
                      <div className="nav-tab" onClick={() => handleTabClick('help')}>
                        <i className="fas fa-question"></i>
                        <span>Help</span>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
