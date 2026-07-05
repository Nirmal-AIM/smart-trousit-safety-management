import React, { useState, useEffect, useRef } from 'react'
import './Chatbot.css'

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Hello! I am your Smart Safety Assistant. Ask me anything about tourist places, guide ratings, or emergency statuses. I can also perform live data analysis on these records!",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const [inputVal, setInputVal] = useState('')
  const chatEndRef = useRef(null)

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  // Mock Datasets
  const placesData = [
    { name: "Red Fort", category: "Historical Site", safetyLevel: "High Safety Profile", risk: "Low", monitoring: "Active" },
    { name: "India Gate", category: "War Memorial", safetyLevel: "High Safety Profile", risk: "Low", monitoring: "Active" },
    { name: "Chandni Chowk", category: "Shopping & Food", safetyLevel: "Moderate Safety Profile", risk: "Medium", monitoring: "Active" }
  ]

  const guidesData = [
    { name: "Rajesh Kumar", experience: 8, rating: 4.9, ratingCount: 234, safetyScore: 98, price: 12000 },
    { name: "Priya Sharma", experience: 6, rating: 4.8, ratingCount: 189, safetyScore: 95, price: 11800 },
    { name: "Mohammed Ali", experience: 10, rating: 4.7, ratingCount: 150, safetyScore: 97, price: 12200 }
  ]

  const activeIncidents = [
    { id: "EMG001", type: "Medical Collapse", tourist: "John Smith", location: "Red Fort, Delhi" },
    { id: "EMG002", type: "Harassment Alert", tourist: "Maria Garcia", location: "Old Delhi Market" },
    { id: "EMG003", type: "Lost Emergency", tourist: "Li Wei", location: "Unknown - last seen CP" }
  ]

  const analyzeGuides = () => {
    const totalRating = guidesData.reduce((acc, guide) => acc + guide.rating, 0)
    const avgRating = (totalRating / guidesData.length).toFixed(2)
    const avgSafetyScore = (guidesData.reduce((acc, g) => acc + g.safetyScore, 0) / guidesData.length).toFixed(1)
    
    return {
      text: `### Guide Data Analysis\nHere is the computed safety and rating summary for our ${guidesData.length} verified guides:\n\n* **Average Rating**: ${avgRating} ★ / 5.0 ★\n* **Average Safety Score**: ${avgSafetyScore}% (Critical emergency training metric)\n* **Average Cost**: ₹${Math.floor(guidesData.reduce((acc, g) => acc + g.price, 0) / guidesData.length)}/day`,
      table: (
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Guide</th>
              <th>Rating</th>
              <th>Safety Score</th>
            </tr>
          </thead>
          <tbody>
            {guidesData.map((g, idx) => (
              <tr key={idx}>
                <td>{g.name}</td>
                <td>{g.rating} ★</td>
                <td>{g.safetyScore}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }
  }

  const analyzePlaces = () => {
    const riskiest = placesData.filter(p => p.risk === "Medium" || p.risk === "High")
    const safest = placesData.filter(p => p.risk === "Low")
    
    return {
      text: `### Tourist Destinations Safety Profile\nAll registered places are under active geofencing boundary monitoring:\n\n* **Safest Zones (Low Risk)**: ${safest.map(s => s.name).join(', ')}\n* **Moderate/High Risk Zones**: ${riskiest.map(r => r.name).join(', ')} (Stay Alert!)`,
      table: (
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Place</th>
              <th>Risk Level</th>
              <th>Monitoring Status</th>
            </tr>
          </thead>
          <tbody>
            {placesData.map((p, idx) => (
              <tr key={idx}>
                <td>{p.name}</td>
                <td>{p.risk} Risk</td>
                <td style={{ color: '#10b981', fontWeight: 600 }}>{p.monitoring}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }
  }

  const analyzeIncidents = () => {
    return {
      text: `### Active Emergencies Log\nCurrently, there are **${activeIncidents.length} active emergency dispatches** reported by our control center:`,
      table: (
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Incident</th>
              <th>Tourist</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            {activeIncidents.map((i, idx) => (
              <tr key={idx}>
                <td>{i.type}</td>
                <td>{i.tourist}</td>
                <td>{i.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    }
  }

  const getResponse = (query) => {
    const q = query.toLowerCase()
    
    if (q.includes('rating') || q.includes('average') || q.includes('analyse guide') || q.includes('analyze guide')) {
      const analysis = analyzeGuides()
      return {
        text: analysis.text,
        customContent: analysis.table
      }
    }
    
    if (q.includes('safe') || q.includes('risk') || q.includes('places') || q.includes('destination')) {
      const analysis = analyzePlaces()
      return {
        text: analysis.text,
        customContent: analysis.table
      }
    }
    
    if (q.includes('emergency') || q.includes('incident') || q.includes('active') || q.includes('police')) {
      const analysis = analyzeIncidents()
      return {
        text: analysis.text,
        customContent: analysis.table
      }
    }

    if (q.includes('guide')) {
      return {
        text: `We have ${guidesData.length} highly trained guides available. Rajesh Kumar (Agra & Heritage, 4.9★), Priya Sharma (Adventure & Spiritual, 4.8★), and Mohammed Ali (Mughal Architecture, 4.7★). Type "ratings" to see their statistical breakdown.`
      }
    }

    if (q.includes('red fort')) {
      return {
        text: `**Red Fort Safety stats**:\n- Safety Level: Low Risk / UNESCO heritage site\n- Monitoring: Active Geofencing boundary\n- Guides assigned: Rajesh Kumar.\nWould you like to search for Red Fort or map routes?`,
        customContent: (
          <div style={{ display: 'flex', gap: '10px' }}>
            <a href="https://www.google.com/search?q=Red+Fort+Delhi" target="_blank" rel="noreferrer" className="google-link-btn">
              <i className="fab fa-google"></i> Search Red Fort
            </a>
            <a href="https://www.google.com/maps/search/?api=1&query=Red+Fort+Delhi" target="_blank" rel="noreferrer" className="google-link-btn">
              <i className="fas fa-map-marker-alt"></i> View Google Maps
            </a>
          </div>
        )
      }
    }

    if (q.includes('india gate')) {
      return {
        text: `**India Gate Safety stats**:\n- Safety Level: Low Risk / War memorial\n- Monitoring: 24/7 CCTV & Geofencing perimeter.\nWould you like to search for India Gate or map routes?`,
        customContent: (
          <div style={{ display: 'flex', gap: '10px' }}>
            <a href="https://www.google.com/search?q=India+Gate+Delhi" target="_blank" rel="noreferrer" className="google-link-btn">
              <i className="fab fa-google"></i> Search India Gate
            </a>
            <a href="https://www.google.com/maps/search/?api=1&query=India+Gate+Delhi" target="_blank" rel="noreferrer" className="google-link-btn">
              <i className="fas fa-map-marker-alt"></i> View Google Maps
            </a>
          </div>
        )
      }
    }

    if (q.includes('chandni chowk')) {
      return {
        text: `**Chandni Chowk Safety stats**:\n- Safety Level: Medium Risk (Crowded market)\n- Monitoring: Active Geofencing boundary with police patrol.\nStay alert and avoid narrow, unmonitored lanes.`,
        customContent: (
          <div style={{ display: 'flex', gap: '10px' }}>
            <a href="https://www.google.com/search?q=Chandni+Chowk+Delhi" target="_blank" rel="noreferrer" className="google-link-btn">
              <i className="fab fa-google"></i> Search Chandni Chowk
            </a>
            <a href="https://www.google.com/maps/search/?api=1&query=Chandni+Chowk+Delhi" target="_blank" rel="noreferrer" className="google-link-btn">
              <i className="fas fa-map-marker-alt"></i> View Google Maps
            </a>
          </div>
        )
      }
    }

    if (q.includes('id') || q.includes('register') || q.includes('dtid')) {
      return {
        text: "To register for a Digital Tourist ID:\n1. Click the **'Get Digital Tourist ID'** button on the homepage (or navigate to '/virid').\n2. Complete the registration wizard steps.\n3. Upload your document scan (passport/Aadhaar).\n4. Receive your unique Blockchain verification token!"
      }
    }

    if (q.includes('geofenc')) {
      return {
        text: "Our geofencing technology creates a virtual border around tourist sites. The system triggers warnings on the tourist's mobile safety app and notifies local police control panels in case of unauthorized boundary crossings or anomalies."
      }
    }

    // Default Fallback
    return {
      text: "I didn't quite catch that. You can type keywords like 'Ratings' to analyze guides, 'Safe' to analyze places safety, 'Active' for emergencies, or search specific places like 'Red Fort', 'India Gate', or 'Chandni Chowk'."
    }
  }

  const handleSend = (textToSend) => {
    const val = textToSend || inputVal
    if (!val.trim()) return

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: val,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages(prev => [...prev, userMsg])
    setInputVal('')

    // Delay bot reply for premium typing feel
    setTimeout(() => {
      const response = getResponse(val)
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: response.text,
        customContent: response.customContent,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      setMessages(prev => [...prev, botMsg])
    }, 1000)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend()
    }
  }

  const suggestions = [
    { label: '📊 Analyze Guide Ratings', query: 'Analyse guide ratings' },
    { label: '🛡️ Safety of Places', query: 'Analyse safety of places' },
    { label: '🚨 Active Emergencies', query: 'List active emergency logs' },
    { label: '🏰 Red Fort Stats', query: 'Tell me about Red Fort' }
  ]

  return (
    <>
      {/* Floating Circle Button */}
      <div 
        className={`chatbot-bubble ${isOpen ? 'open' : ''}`} 
        onClick={() => setIsOpen(true)}
        title="Chat with Safety Assistant"
      >
        <i className="fas fa-comments"></i>
      </div>

      {/* Expanded Chat Window */}
      <div className={`chat-window ${isOpen ? 'open' : ''}`}>
        <div className="chat-header">
          <div className="chat-header-info">
            <i className="fas fa-user-shield"></i>
            <div className="chat-title">
              <h3>Safety AI Assistant</h3>
              <div className="chat-status">
                <span className="status-dot"></span> Online & Analyzing
              </div>
            </div>
          </div>
          <button className="chat-close-btn" onClick={() => setIsOpen(false)}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.sender}`}>
              <div style={{ whiteSpace: 'pre-wrap' }}>
                {msg.text}
              </div>
              {msg.customContent && (
                <div style={{ marginTop: '10px' }}>
                  {msg.customContent}
                </div>
              )}
              <span className="message-time">{msg.time}</span>
            </div>
          ))}
          <div ref={chatEndRef}></div>
        </div>

        {/* Suggestion Chips */}
        <div className="suggestion-container">
          {suggestions.map((sug, idx) => (
            <button 
              key={idx} 
              className="suggestion-chip" 
              onClick={() => handleSend(sug.query)}
            >
              {sug.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="chat-input-bar">
          <input 
            type="text" 
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your safety query here..." 
          />
          <button className="chat-send-btn" onClick={() => handleSend()}>
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </>
  )
}
