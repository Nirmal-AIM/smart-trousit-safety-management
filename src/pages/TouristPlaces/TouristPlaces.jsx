import React, { useState, useEffect, useRef } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import './TouristPlaces.css'

import { db } from '../../firebase'
import { collection, addDoc, onSnapshot } from 'firebase/firestore'

const defaultDestinations = [
  {
    name: "Red Fort",
    desc: "Historic walled city of Old Delhi, served as the main residence of the Mughal Emperors. UNESCO World Heritage Site.",
    risk: "Historical Monument - Low Risk",
    riskClass: "low-risk",
    level: "LOW",
    lat: 28.6562,
    lng: 77.2410
  },
  {
    name: "India Gate",
    desc: "War memorial dedicated to soldiers who died in World War I. Beautiful evening walks and street food available.",
    risk: "War Memorial - Low Risk",
    riskClass: "low-risk",
    level: "LOW",
    lat: 28.6129,
    lng: 77.2295
  },
  {
    name: "Chandni Chowk",
    desc: "Bustling market in Old Delhi with narrow lanes, street food, and traditional shopping. Can get crowded, stay alert.",
    risk: "Shopping & Food - Medium Risk",
    riskClass: "medium-risk",
    level: "MEDIUM",
    lat: 28.6506,
    lng: 77.2303
  },
  {
    name: "Qutub Minar",
    desc: "A UNESCO World Heritage Site and the tallest minaret in India, built in 1193. Surrounded by beautiful gardens.",
    risk: "Historical Monument - Low Risk",
    riskClass: "low-risk",
    level: "LOW",
    lat: 28.5244,
    lng: 77.1855
  },
  {
    name: "Humayun's Tomb",
    desc: "Magnificent Mughal-era tomb and a UNESCO World Heritage Site. Peaceful gardens perfect for relaxing walks.",
    risk: "Historical Monument - Low Risk",
    riskClass: "low-risk",
    level: "LOW",
    lat: 28.5933,
    lng: 77.2507
  },
  {
    name: "Lotus Temple",
    desc: "A Bahá'í House of Worship renowned for its flower-shaped architecture. Open to all religions for meditation.",
    risk: "Religious Site - Low Risk",
    riskClass: "low-risk",
    level: "LOW",
    lat: 28.5535,
    lng: 77.2588
  }
]

export default function TouristPlaces() {
  const mapRef = useRef(null)
  const [mapReady, setMapReady] = useState(false)
  const [searchVal, setSearchVal] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [destinations, setDestinations] = useState(defaultDestinations)
  const [searchMsg, setSearchMsg] = useState('')
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])

  // Load verified places from Firestore dynamically
  useEffect(() => {
    try {
      const unsubscribe = onSnapshot(collection(db, 'places'), (snapshot) => {
        const list = []
        snapshot.forEach((doc) => {
          list.push(doc.data())
        })
        if (list.length > 0) {
          // Merge local defaults with custom added places from Firestore
          const merged = [...defaultDestinations]
          list.forEach(item => {
            if (!merged.some(d => d.name.toLowerCase() === item.name.toLowerCase())) {
              merged.push(item)
            }
          })
          setDestinations(merged)
        }
      }, (err) => {
        console.warn('Firestore places load failed, using local fallback:', err)
      })
      return () => unsubscribe()
    } catch (err) {
      console.warn('Firebase init error, using local fallback:', err)
    }
  }, [])

  // Safe Leaflet map mount — only after the div is rendered
  useEffect(() => {
    const tryMount = () => {
      if (!mapRef.current || mapInstanceRef.current) return
      if (typeof window.L === 'undefined') {
        setTimeout(tryMount, 200)
        return
      }

      try {
        const map = window.L.map(mapRef.current, { zoomControl: true }).setView([28.6304, 77.2177], 12)

        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map)

        mapInstanceRef.current = map
        setMapReady(true)
      } catch (err) {
        console.warn('Map init error:', err)
      }
    }

    tryMount()
  }, [])

  // Render markers dynamically when destinations load or update
  useEffect(() => {
    if (!mapInstanceRef.current || !window.L || !mapReady) return

    // Clear old markers
    markersRef.current.forEach(m => mapInstanceRef.current.removeLayer(m))
    markersRef.current = []

    // Add new markers
    destinations.forEach(dest => {
      try {
        const m = window.L.marker([dest.lat, dest.lng])
          .addTo(mapInstanceRef.current)
          .bindPopup(`<b>${dest.name}</b><br/><small>${dest.risk}</small>`)
        markersRef.current.push(m)
      } catch (err) {
        console.warn('Failed to add marker to map:', err)
      }
    })
  }, [destinations, mapReady])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchVal.trim()) return
    setIsSearching(true)
    setSearchMsg('')

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchVal)}&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      )
      const data = await res.json()
      setIsSearching(false)

      if (data && data.length > 0) {
        const result = data[0]
        const lat = parseFloat(result.lat)
        const lon = parseFloat(result.lon)

        if (mapInstanceRef.current && window.L) {
          mapInstanceRef.current.setView([lat, lon], 15)
          const m = window.L.marker([lat, lon])
            .addTo(mapInstanceRef.current)
            .bindPopup(`<b>${result.display_name}</b>`)
            .openPopup()
          markersRef.current.push(m)
        }

        const newPlace = {
          name: result.name || searchVal,
          desc: result.display_name,
          risk: 'Searched Location - Verify Safety Locally',
          riskClass: 'low-risk',
          level: 'N/A',
          lat, 
          lng: lon
        }

        // Optimistically add to local state
        setDestinations(prev => {
          if (prev.some(d => d.name.toLowerCase() === newPlace.name.toLowerCase())) return prev
          return [...prev, newPlace]
        })

        // Save new place asynchronously to Firestore
        try {
          await addDoc(collection(db, 'places'), newPlace)
        } catch (err) {
          console.warn('Failed to save place to Firestore:', err)
        }

        setSearchMsg(`✅ Found: ${result.display_name}`)
        setSearchVal('')
      } else {
        setSearchMsg('❌ No results found. Try a more specific name.')
      }
    } catch {
      setIsSearching(false)
      setSearchMsg('❌ Network error. Please check your connection.')
    }
  }

  return (
    <div className="tourist-places-page">
      <Navbar />

      {/* Hero */}
      <section className="tp-hero">
        <h1>Welcome Tourists &amp; Visitors</h1>
        <p>Explore safe and verified tourist destinations with advanced safety monitoring</p>
      </section>

      {/* Map Section */}
      <section className="tp-map-section">
        <div className="tp-section-title">
          <h2>Interactive Safety Map</h2>
          <p>Search any destination — the map will pan and add a marker automatically</p>
        </div>

        <form className="tp-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            placeholder="Search a place (e.g. Qutub Minar, Agra Fort, Mysore Palace)..."
          />
          <button type="submit" disabled={isSearching}>
            {isSearching
              ? <><i className="fas fa-spinner fa-spin"></i> Searching...</>
              : <><i className="fas fa-search"></i> Search</>
            }
          </button>
        </form>

        {searchMsg && <p className="tp-search-msg">{searchMsg}</p>}

        <div ref={mapRef} className="tp-map-canvas">
          {!mapReady && (
            <div className="tp-map-placeholder">
              <i className="fas fa-map-marked-alt fa-3x"></i>
              <p>Loading OpenStreetMap...</p>
            </div>
          )}
        </div>
      </section>

      {/* Feature Pills */}
      <section className="tp-features">
        <div className="tp-feature-pill">
          <i className="fas fa-map-marked-alt"></i>
          <span>Geofenced Safety</span>
        </div>
        <div className="tp-feature-pill">
          <i className="fas fa-shield-alt"></i>
          <span>Border Monitoring</span>
        </div>
        <div className="tp-feature-pill">
          <i className="fas fa-check-circle"></i>
          <span>Verified Destinations</span>
        </div>
        <div className="tp-feature-pill">
          <i className="fas fa-ambulance"></i>
          <span>Emergency Ready</span>
        </div>
      </section>

      <div className="tp-divider"></div>

      {/* Destinations Grid */}
      <section className="tp-destinations">
        <div className="tp-section-title">
          <h2>Verified Tourist Destinations</h2>
          <p>All locations monitored with advanced geofencing and safety protocols</p>
        </div>

        <div className="tp-destination-grid">
          {destinations.map((dest, idx) => (
            <div key={idx} className="tp-destination-card">
              <div className="tp-card-header">
                <h3>{dest.name}</h3>
                <span className={`tp-risk-badge ${dest.riskClass}`}>{dest.level}</span>
              </div>
              <div className="tp-card-body">
                <p className="tp-card-desc">{dest.desc}</p>
                <div className={`tp-risk-tag ${dest.riskClass}`}>{dest.risk}</div>
                <div className="tp-card-stats">
                  <div className="tp-stat">
                    <i className="fas fa-satellite-dish" style={{ color: '#10b981' }}></i>
                    <span>Monitoring: <strong>Active</strong></span>
                  </div>
                  <div className="tp-stat">
                    <i className="fas fa-draw-polygon" style={{ color: '#3b82f6' }}></i>
                    <span>Geofence: <strong>Enabled</strong></span>
                  </div>
                </div>
                <button
                  className="tp-details-btn"
                  onClick={() => alert(`${dest.name} — Safety monitoring active. All geofence boundaries are secure.`)}
                >
                  View Safety Details &amp; Book Services
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Geofencing Info */}
      <section className="tp-geofencing">
        <h2>Geofencing &amp; Border Safety Information</h2>
        <div className="tp-info-cards">
          <div className="tp-info-card">
            <h3>What is Geofencing?</h3>
            <p>Geofencing creates virtual boundaries around tourist areas. When you enter or exit these zones, our system automatically monitors your safety and alerts authorities if needed.</p>
            <ul>
              <li>Real-time location monitoring within safe zones</li>
              <li>Automatic alerts if you deviate from safe areas</li>
              <li>Emergency response coordination</li>
            </ul>
          </div>
          <div className="tp-info-card">
            <h3>Border Safety Protocols</h3>
            <p>Our advanced border monitoring ensures your safety by maintaining secure perimeters around all tourist destinations with 24/7 surveillance.</p>
            <ul>
              <li>24/7 perimeter monitoring</li>
              <li>Instant emergency response system</li>
              <li>Multi-language safety communications</li>
            </ul>
          </div>
        </div>

        <div className="tp-how-it-works">
          <h3>How It Works</h3>
          <div className="tp-steps">
            <div className="tp-step">
              <div className="tp-step-icon"><i className="fas fa-map-marker-alt"></i></div>
              <h4>Enter Destination</h4>
              <p>System activates monitoring</p>
            </div>
            <div className="tp-step">
              <div className="tp-step-icon"><i className="fas fa-route"></i></div>
              <h4>Stay Within Bounds</h4>
              <p>Enjoy safe exploration</p>
            </div>
            <div className="tp-step">
              <div className="tp-step-icon"><i className="fas fa-life-ring"></i></div>
              <h4>Emergency Support</h4>
              <p>Instant help if needed</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
