import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import './Home.css'

export default function Home() {
  const cardsRef = useRef([])
  const navigate = useNavigate()
  const [activeService, setActiveService] = useState(0)

  const services = [
    {
      id: 0,
      icon: "fa-id-card",
      color: "#3b82f6",
      bg: "rgba(59, 130, 246, 0.1)",
      title: "Blockchain Identity Verification",
      shortDesc: "Generate your secure, time-limited Digital Tourist ID (DTID).",
      desc: "Verify your profile instantly with Aadhaar or Passport to lock in maximum safety. Generates a blockchain-secured QR identity card with time-limited validity for instant authority check-ins.",
      link: "/virid",
      action: "Generate Tourist ID",
      mockup: {
        title: "Digital Tourist Card Preview",
        badge: "SECURE NODE ACTIVE",
        badgeColor: "#10b981",
        content: (
          <div className="mockup-identity-card">
            <div className="card-top">
              <span className="gov-title">Govt. of India Verified</span>
              <span className="status-dot-active">Active</span>
            </div>
            <div className="card-body-wrap">
              <div className="card-qr">
                <i className="fas fa-qrcode fa-4x" style={{ color: '#1e3a8a' }}></i>
              </div>
              <div className="card-info">
                <h4>Alex Morgan</h4>
                <p>ID: <strong>DT2026-X892</strong></p>
                <p>Expires: <strong>24h (Time-locked)</strong></p>
                <span className="verify-badge">✓ Blockchain Verified</span>
              </div>
            </div>
          </div>
        )
      }
    },
    {
      id: 1,
      icon: "fa-map-marked-alt",
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
      title: "Interactive Geofenced Maps",
      shortDesc: "Explore verified local spots with real-time geofence monitoring.",
      desc: "Track safe zones on OpenStreetMap, receive alerts when crossing geofence borders, and verify boundary statuses of all historic monuments in real-time.",
      link: "/touristplace",
      action: "Explore Safe Spots",
      mockup: {
        title: "Active Boundary Monitor",
        badge: "GEOFENCE SECURED",
        badgeColor: "#3b82f6",
        content: (
          <div className="mockup-map-card">
            <div className="map-radar">
              <div className="radar-circle"></div>
              <div className="radar-circle secondary"></div>
              <i className="fas fa-map-marker-alt" style={{ color: '#ef4444', fontSize: '24px', zIndex: 10 }}></i>
            </div>
            <div className="map-info">
              <h4>Current Zone: Red Fort Perimeter</h4>
              <div className="info-bar-green">Safety Status: Secure (Low Anomaly Score)</div>
              <p>Active monitoring frequency: <strong>5s intervals</strong></p>
            </div>
          </div>
        )
      }
    },
    {
      id: 2,
      icon: "fa-route",
      color: "#8b5cf6",
      bg: "rgba(139, 92, 246, 0.1)",
      title: "Safe Transport & Fare Calculator",
      shortDesc: "Route locations safely using OSRM mapping.",
      desc: "Get real-time driving route polylines, automatic fare estimates (fixed at ₹12/km to prevent scams), and contact verified driver databases equipped with panic safety alerts.",
      link: "/travel",
      action: "Book Safe Ride",
      mockup: {
        title: "OSRM Transit Planner",
        badge: "VERIFIED RIDE READY",
        badgeColor: "#8b5cf6",
        content: (
          <div className="mockup-ride-card">
            <div className="ride-route-header">
              <p><i className="fas fa-circle" style={{ color: '#3b82f6', fontSize: '10px' }}></i> CP Circle, Delhi</p>
              <div className="route-line-vertical"></div>
              <p><i className="fas fa-map-pin" style={{ color: '#ef4444' }}></i> Indira Gandhi Int. Airport</p>
            </div>
            <div className="ride-stats-row">
              <div className="ride-stat-box">
                <span>Distance</span>
                <strong>14.2 km</strong>
              </div>
              <div className="ride-stat-box">
                <span>Calculated Cost</span>
                <strong>₹170.00</strong>
              </div>
            </div>
            <div className="verified-driver-pill">
              <i className="fas fa-user-check"></i>
              <span>Driver Rajesh K. • 4.9★ rating</span>
            </div>
          </div>
        )
      }
    },
    {
      id: 3,
      icon: "fa-ambulance",
      color: "#ef4444",
      bg: "rgba(239, 68, 68, 0.1)",
      title: "Instant Emergency Response",
      shortDesc: "Locate nearby hospitals and police checkposts within 3km.",
      desc: "Trigger emergency assistance, file e-FIR registers, and immediately dispatch coordinates to nearby verified response units automatically in case of risk.",
      link: "/emergency",
      action: "Emergency Portal",
      mockup: {
        title: "SOS Control Center",
        badge: "ALERTS READY",
        badgeColor: "#ef4444",
        content: (
          <div className="mockup-emergency-card">
            <div className="sos-pulse-button">
              <span>DECLARE SOS</span>
            </div>
            <div className="emergency-contacts-mini">
              <div className="contact-mini-row">
                <span>Police Helpline:</span>
                <strong>100</strong>
              </div>
              <div className="contact-mini-row">
                <span>Medical Dispatch:</span>
                <strong>108</strong>
              </div>
            </div>
          </div>
        )
      }
    },
    {
      id: 4,
      icon: "fa-comments",
      color: "#eab308",
      bg: "rgba(234, 179, 8, 0.1)",
      title: "AI Safety Analytics Assistant",
      shortDesc: "Chat with our safety bot to parse guide ratings and active safety logs.",
      desc: "Speak with our global AI bot overlay to analyze local tourist safety trends, view registered guide ratings, parse safety logs, or get immediate redirect maps linkouts.",
      link: "#",
      action: "Launch Chatbot",
      isChatbot: true,
      mockup: {
        title: "AI Bot Terminal",
        badge: "AI CORE ONLINE",
        badgeColor: "#eab308",
        content: (
          <div className="mockup-chat-card">
            <div className="chat-msg bot">
              <p>Hi there! I've analyzed the registered guides for Old Delhi: average rating is <strong>4.8★</strong> and safety compliance is <strong>98%</strong>.</p>
            </div>
            <div className="chat-suggestions-mini">
              <span>"Analyse Guides"</span>
              <span>"Check Safe Spots"</span>
            </div>
          </div>
        )
      }
    }
  ]

  const handleServiceClick = (service) => {
    if (service.isChatbot) {
      const bubble = document.querySelector('.chatbot-bubble')
      if (bubble) bubble.click()
    } else {
      navigate(service.link)
    }
  }

  // Card reveal on scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = 1
          entry.target.style.transform = 'translateY(0)'
        }
      })
    }, { threshold: 0.1 })

    cardsRef.current.forEach(card => {
      if (card) {
        card.style.opacity = 0
        card.style.transform = 'translateY(20px)'
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease'
        observer.observe(card)
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <div className="home-page">
      <Navbar />

      <section className="hero">
        <p className="tagline">Government of India Initiative</p>
        <h1>Smart Tourist Safety <span>Monitoring System</span></h1>
        <p className="desc">
          Advanced AI-powered safety monitoring and incident response system ensuring comprehensive protection 
          for tourists with real-time tracking, emergency response, and blockchain-secured digital identity verification.
        </p>
        <div className="hero-buttons">
          <Link to="/virid" style={{ textDecoration: 'none' }}>
            <button className="primary-btn"><i className="fas fa-id-card"></i>Get Digital Tourist ID</button>
          </Link>
          <Link to="/mobileinterface" style={{ textDecoration: 'none', color: 'black' }}>
            <button className="secondary-btn" style={{ color: 'black' }}><i className="fas fa-mobile-alt"></i> Download Mobile App</button>
          </Link>
        </div>
      </section>

      {/* Upgraded Premium Interactive split Services showcase */}
      <section className="interactive-showcase">
        <div className="showcase-header">
          <h2>What Our Website Can Do For You</h2>
          <p>Hover or click on any capability to preview the safety module interface</p>
        </div>

        <div className="showcase-container">
          {/* Left Menu Selection */}
          <div className="showcase-menu">
            {services.map((service, idx) => (
              <div 
                key={service.id} 
                className={`showcase-item ${activeService === idx ? 'active' : ''}`}
                onMouseEnter={() => setActiveService(idx)}
                onClick={() => setActiveService(idx)}
              >
                <div className="showcase-icon-box" style={{ background: service.bg, color: service.color }}>
                  <i className={`fas ${service.icon}`}></i>
                </div>
                <div className="showcase-item-text">
                  <h3>{service.title}</h3>
                  <p>{service.shortDesc}</p>
                </div>
                <div className="active-glow-indicator" style={{ background: service.color }}></div>
              </div>
            ))}
          </div>

          {/* Right Glassmorphic Preview Screen */}
          <div className="showcase-preview">
            <div className="preview-terminal-header">
              <div className="terminal-dots">
                <span className="dot red"></span>
                <span className="dot yellow"></span>
                <span className="dot green"></span>
              </div>
              <div className="terminal-title">{services[activeService].mockup.title}</div>
              <span className="terminal-badge" style={{ background: `${services[activeService].color}15`, color: services[activeService].color }}>
                {services[activeService].mockup.badge}
              </span>
            </div>
            
            <div className="preview-terminal-body">
              <div className="preview-dynamic-content">
                {services[activeService].mockup.content}
              </div>
              <div className="preview-text-info">
                <h3>{services[activeService].title}</h3>
                <p>{services[activeService].desc}</p>
                <button 
                  className="preview-action-btn" 
                  style={{ background: services[activeService].color }}
                  onClick={() => handleServiceClick(services[activeService])}
                >
                  {services[activeService].action} <i className="fas fa-chevron-right"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <h2>Core Safety Features</h2>
        <div className="feature-cards">
          <div className="card" ref={el => cardsRef.current[0] = el}>
            <h3><i className="fas fa-id-card"></i> Digital Tourist ID</h3>
            <p>Secure blockchain-based identity verification system for all tourists</p>
            <ul>
              <li>KYC verification with Aadhaar/Passport</li>
              <li>Blockchain-secured tokens</li>
              <li>QR code generation</li>
              <li>Time-limited validity</li>
            </ul>
            <button onClick={() => navigate('/virid')}><i className="fas fa-qrcode"></i> Generate ID</button>
          </div>
          <div className="card" ref={el => cardsRef.current[1] = el}>
            <h3><i className="fas fa-mobile-alt"></i> Mobile Safety App</h3>
            <p>AI-powered mobile application with real-time safety features</p>
            <ul>
              <li>Panic button with GPS</li>
              <li>Geofencing alerts</li>
              <li>Family tracking (opt-in)</li>
              <li>Multilingual support</li>
            </ul>
            <button onClick={() => navigate('/mobileinterface')}><i className="fas fa-download"></i> Download App</button>
          </div>
          <div className="card" ref={el => cardsRef.current[2] = el}>
            <h3><i className="fas fa-brain"></i> AI Analytics</h3>
            <p>Machine learning powered anomaly detection and risk assessment</p>
            <ul>
              <li>Behavior pattern analysis</li>
              <li>Route deviation detection</li>
              <li>Inactivity monitoring</li>
              <li>Predictive risk scoring</li>
            </ul>
            <button onClick={() => navigate('/adminaccess')}><i className="fas fa-chart-line"></i> View Analytics</button>
          </div>
          <div className="card" ref={el => cardsRef.current[3] = el}>
            <h3><i className="fas fa-desktop"></i> Command Center</h3>
            <p>Real-time monitoring dashboard for authorities and emergency response</p>
            <ul>
              <li>Live tourist tracking</li>
              <li>Interactive heatmaps</li>
              <li>Alert management</li>
              <li>Automated e-FIR generation</li>
            </ul>
            <button onClick={() => navigate('/policedash')}><i className="fas fa-tachometer-alt"></i> Access Dashboard</button>
          </div>
        </div>
      </section>

      <section className="system-status">
        <h2>System Status</h2>
        <div className="status-cards">
          <div className="status-card">
            <h3><i className="fas fa-link"></i> Blockchain Network</h3>
            <p className="status-value">Online</p>
          </div>
          <div className="status-card">
            <h3><i className="fas fa-id-badge"></i> ID Generation</h3>
            <p className="status-value">Available</p>
          </div>
          <div className="status-card">
            <h3><i className="fas fa-shield-alt"></i> Verification Service</h3>
            <p className="status-value">Active</p>
          </div>
          <div className="status-card">
            <h3><i className="fas fa-database"></i> Data Storage</h3>
            <p className="status-value">Secure</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
