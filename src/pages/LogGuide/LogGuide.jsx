import React, { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import './LogGuide.css'

export default function LogGuide() {
  const [blockchainId, setBlockchainId] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('touristLoggedIn') === 'true') {
      setIsLoggedIn(true)
    }
  }, [])

  const handleVerify = (e) => {
    e.preventDefault()
    if (!blockchainId.trim()) {
      alert('Please enter your Blockchain Tourist ID')
      return
    }

    if (blockchainId.trim().startsWith('DT') && blockchainId.trim().length >= 8) {
      setIsVerifying(true)
      setTimeout(() => {
        localStorage.setItem('touristLoggedIn', 'true')
        localStorage.setItem('touristId', blockchainId)
        setIsLoggedIn(true)
        setIsVerifying(false)
      }, 2000)
    } else {
      alert('Invalid Blockchain Tourist ID format. Please enter a valid ID (e.g., DT2024001)')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('touristLoggedIn')
    localStorage.removeItem('touristId')
    setIsLoggedIn(false)
    setBlockchainId('')
  }

  const handleChat = (guideName) => {
    alert(`Opening chat with ${guideName}`)
  }

  const handleBook = (guideName) => {
    alert(`Booking ${guideName} for your tour`)
  }

  const guides = [
    {
      name: "Rajesh Kumar",
      location: "New Delhi - 8 years",
      rating: "4.9",
      ratingCount: 234,
      safetyScore: "98%",
      description: "Expert heritage guide with deep knowledge of Mughal architecture and Delhi's rich history. Certified in first aid and emergency response.",
      specializations: ["Historical Sites", "Cultural Tours", "Photography"],
      languages: ["English", "Hindi", "German", "French"],
      certifications: ["Licensed Tourist Guide", "First Aid Certified"],
      price: "₹12,000/day",
      availability: "Available"
    },
    {
      name: "Priya Sharma",
      location: "Rishikesh - 6 years",
      rating: "4.8",
      ratingCount: 189,
      safetyScore: "95%",
      description: "Adventure enthusiast specializing in Himalayan treks and spiritual tours. Expert in outdoor safety and wilderness first aid.",
      specializations: ["Adventure Tours", "Nature Walks", "Local Cuisine"],
      languages: ["English", "Hindi", "Spanish"],
      certifications: ["Adventure Guide License", "Wilderness First Aid"],
      price: "₹11,800/day",
      availability: "Busy until 25th"
    },
    {
      name: "Mohammed Ali",
      location: "Agra - 10 years",
      rating: "4.7",
      ratingCount: 150,
      safetyScore: "97%",
      description: "Taj Mahal specialist with expertise in Mughal architecture and local Agra cuisine. Multi-lingual with excellent safety record.",
      specializations: ["Architecture", "Food Tours", "Local Markets"],
      languages: ["English", "Hindi", "Arabic", "Urdu"],
      certifications: ["Government Licensed", "Heritage Conservation"],
      price: "₹12,200/day",
      availability: "Available"
    }
  ]

  return (
    <div className="log-guide-page">
      <Navbar showLogout={isLoggedIn} onLogout={handleLogout} />

      {!isLoggedIn ? (
        <div className="container" id="login-container">
          <div className="auth-card">
            <div className="auth-header">
              <div className="auth-icon">
                <i className="fas fa-link"></i>
              </div>
              <h1 className="auth-title">Blockchain ID Verification</h1>
              <p class="auth-subtitle">Enter your blockchain-based Tourist ID to access the portal</p>
            </div>

            <form onSubmit={handleVerify}>
              <div className="blockchain-id-input">
                <label className="input-label">Your Blockchain Tourist ID</label>
                <input 
                  type="text" 
                  className="input-field" 
                  id="blockchain-id" 
                  value={blockchainId}
                  onChange={(e) => setBlockchainId(e.target.value)}
                  placeholder="Enter your DTID (e.g., DT2024001)"
                  disabled={isVerifying}
                />
              </div>

              <button type="submit" className="verify-btn" id="verify-btn" disabled={isVerifying}>
                {isVerifying ? (
                  <>
                    <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> Verifying...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check-circle" style={{ marginRight: '8px' }}></i> Verify & Access Portal
                  </>
                )}
              </button>
            </form>

            <div className="blockchain-info">
              <div className="info-title">
                <i className="fas fa-info-circle"></i> About Blockchain IDs
              </div>
              <p className="info-text">
                Your Tourist ID is stored on a secure blockchain network, ensuring maximum security and privacy. 
                This decentralized approach prevents unauthorized access and protects your personal information.
              </p>
            </div>
          </div>

          <div className="features-section">
            <h2 className="section-title">Why Blockchain Security?</h2>
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon">
                  <i className="fas fa-lock"></i>
                </div>
                <h3 className="feature-title">Enhanced Security</h3>
                <p className="feature-desc">Blockchain technology provides military-grade encryption and decentralized storage for your identity data.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <i className="fas fa-user-shield"></i>
                </div>
                <h3 className="feature-title">Privacy Protection</h3>
                <p className="feature-desc">Your personal information remains private while still being verifiable by authorized parties.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <i className="fas fa-bolt"></i>
                </div>
                <h3 className="feature-title">Instant Verification</h3>
                <p className="feature-desc">Quick identity verification without compromising security or privacy.</p>
              </div>
              <div className="feature-card">
                <div className="feature-icon">
                  <i className="fas fa-globe"></i>
                </div>
                <h3 className="feature-title">Global Access</h3>
                <p className="feature-desc">Access your verified identity from anywhere in the world with an internet connection.</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="guide-portal" id="guide-portal">
          <div className="container">
            <div className="portal-header">
              <h1>Verified Tourist Guides</h1>
              <p>Professional, safety-certified guides integrated with our smart tracking system. All guides are verified, trained in emergency response, and monitored in real-time.</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value">1,247</div>
                <div className="stat-label">Verified Guides</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">342</div>
                <div className="stat-label">Active Today</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">4.8★</div>
                <div className="stat-label">Avg Rating</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">96.5%</div>
                <div className="stat-label">Safety Score</div>
              </div>
            </div>

            <h2 style={{ fontSize: '24px', color: '#1e293b', marginBottom: '20px', width: '100%', textAlign: 'left' }}>Browse Guides</h2>

            <div className="guides-grid">
              {guides.map((guide, idx) => (
                <div key={idx} className="guide-card">
                  <div className="guide-header">
                    <div className="guide-name">
                      {guide.name}
                      <span className="verified-badge">Verified</span>
                    </div>
                    <div className="guide-location">
                      <i className="fas fa-map-marker-alt" style={{ marginRight: '5px' }}></i> {guide.location}
                    </div>
                    <div className="guide-stats">
                      <div className="guide-rating">
                        <span className="rating-value">{guide.rating}</span>
                        <span className="stars" style={{ color: '#fbbf24' }}>★★★★★</span>
                        <span className="rating-count">({guide.ratingCount})</span>
                      </div>
                      <div className="safety-score">{guide.safetyScore}</div>
                    </div>
                  </div>
                  <div className="guide-content">
                    <p className="guide-description">{guide.description}</p>
                    
                    <div className="guide-section">
                      <div className="section-title">
                        <i className="fas fa-tags"></i> Specializations
                      </div>
                      <div className="section-content">
                        {guide.specializations.map((spec, sIdx) => (
                          <span key={sIdx} className="specialization-tag">{spec}</span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="guide-section">
                      <div className="section-title">
                        <i className="fas fa-language"></i> Languages
                      </div>
                      <div className="section-content">
                        {guide.languages.map((lang, lIdx) => (
                          <span key={lIdx} className="language-tag">{lang}</span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="guide-section">
                      <div className="section-title">
                        <i className="fas fa-certificate"></i> Certifications
                      </div>
                      <div className="section-content">
                        {guide.certifications.map((cert, cIdx) => (
                          <span key={cIdx} className="certification-tag"><i className="fas fa-check" style={{ marginRight: '5px' }}></i> {cert}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="guide-footer">
                    <div>
                      <div className="guide-price">{guide.price}</div>
                      <div className="guide-availability">{guide.availability}</div>
                    </div>
                    <div className="guide-actions">
                      <button className="action-btn chat-btn" onClick={() => handleChat(guide.name)}>Chat</button>
                      <button className="action-btn book-btn" onClick={() => handleBook(guide.name)}>Book</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
