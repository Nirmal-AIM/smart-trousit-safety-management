import React, { useEffect, useRef } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import iotImage from '../../assets/IOT_image.jpeg'
import './IotInt.css'

export default function IotInt() {
  const cardsRef = useRef([])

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

    return () => observer.disconnect()
  }, [])

  return (
    <div className="iot-int-page">
      <Navbar />

      {/* Hero Section */}
      <section className="hero">
        <h1>Smart IoT Wearables</h1>
        <p>Advanced wearable technology ensuring tourist safety through real-time monitoring, predictive hazard detection, and instant emergency response capabilities.</p>
      </section>

      <div className="container">
        {/* Smart Band Section */}
        <section className="section">
          <div className="smart-band">
            <div className="band-image">
              <img src={iotImage} alt="SafeGuard Smart Band" />
            </div>
            <div className="band-features">
              <h2>SafeGuard Smart Band</h2>
              <p>Our cutting-edge wearable device combines multiple safety technologies into a sleek, comfortable design that tourists can wear throughout their journey.</p>
              
              <div className="features-grid">
                <div className="feature-item">
                  <i className="fas fa-tint"></i>
                  <h4>Water Resistant</h4>
                </div>
                <div className="feature-item">
                  <i className="fas fa-battery-full"></i>
                  <h4>7-Day Battery</h4>
                </div>
                <div className="feature-item">
                  <i className="fas fa-sync"></i>
                  <h4>Real-time Sync</h4>
                </div>
                <div className="feature-item">
                  <i className="fas fa-language"></i>
                  <h4>Multi-language</h4>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="section">
          <h2>Advanced Safety Features</h2>
          <div className="features-section">
            <div className="feature-card" ref={el => cardsRef.current[0] = el}>
              <h3><i className="fas fa-map-marker-alt"></i> Geo-Fencing Alerts</h3>
              <p>Instant notifications when entering restricted or high-risk areas. Real-time boundary monitoring with customizable alert zones.</p>
            </div>
            <div className="feature-card" ref={el => cardsRef.current[1] = el}>
              <h3><i className="fas fa-heartbeat"></i> Pulse Monitoring</h3>
              <p>Continuous heart rate monitoring with anomaly detection. Alerts authorities if unusual patterns detected.</p>
            </div>
            <div className="feature-card" ref={el => cardsRef.current[2] = el}>
              <h3><i className="fas fa-exclamation-circle"></i> SOS Button</h3>
              <p>One-touch emergency button that instantly alerts authorities, shares location, and activates audio recording.</p>
            </div>
            <div className="feature-card" ref={el => cardsRef.current[3] = el}>
              <h3><i className="fas fa-microphone"></i> Audio Recording</h3>
              <p>Automatic audio recording during emergencies. Provides crucial evidence and context for authorities.</p>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="section">
          <h2>How It Prevents Predictive Hazards</h2>
          <div className="benefits">
            <div className="benefit-card">
              <h3>For Tourists:</h3>
              <ul className="checklist">
                <li>Receive instant alerts before entering dangerous areas</li>
                <li>Health monitoring prevents medical emergencies</li>
                <li>Quick SOS access ensures immediate help</li>
                <li>Real-time location sharing with emergency contacts</li>
              </ul>
            </div>
            <div className="benefit-card">
              <h3>For Authorities:</h3>
              <ul className="checklist">
                <li>Proactive threat detection and response</li>
                <li>Real-time tourist movement analytics</li>
                <li>Automated emergency response protocols</li>
                <li>Evidence collection for incident investigation</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Specifications Section */}
        <section className="section">
          <h2>Technical Specifications</h2>
          <table className="specs-table">
            <thead>
              <tr>
                <th>Connectivity</th>
                <th>Sensors</th>
                <th>Features</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <ul>
                    <li>Bluetooth 5.0 Low Energy</li>
                    <li>NB-IoT for remote areas</li>
                    <li>Wi-Fi 802.11 b/g/n</li>
                    <li>GPS + GLONASS</li>
                  </ul>
                </td>
                <td>
                  <ul>
                    <li>Heart Rate Monitor</li>
                    <li>Accelerometer</li>
                    <li>Gyroscope</li>
                    <li>Environmental Sensors</li>
                  </ul>
                </td>
                <td>
                  <ul>
                    <li>OLED Color Display</li>
                    <li>Built-in Microphone</li>
                    <li>Vibration Motor</li>
                    <li>IP68 Water Resistance</li>
                  </ul>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      <Footer />
    </div>
  )
}
