import React, { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import './AdminAccess.css'

export default function AdminAccess() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  // Resource Usage Stats state
  const [cpu, setCpu] = useState(45)
  const [memory, setMemory] = useState(62)
  const [network, setNetwork] = useState(25)
  const storage = 78 // fixed storage in demo

  useEffect(() => {
    if (localStorage.getItem('adminLoggedIn') === 'true') {
      setIsLoggedIn(true)
    }
  }, [])

  // Simulate resource fluctuations
  useEffect(() => {
    if (isLoggedIn) {
      const interval = setInterval(() => {
        setCpu(Math.floor(Math.random() * 30 + 30))
        setMemory(Math.floor(Math.random() * 20 + 50))
        setNetwork(Math.floor(Math.random() * 30 + 10))
      }, 10000)
      return () => clearInterval(interval)
    }
  }, [isLoggedIn])

  const handleLogin = (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      alert('Please enter both username and password')
      return
    }

    if (username.trim() === 'admin' && password.trim() === 'admin123') {
      setIsAuthenticating(true)
      setTimeout(() => {
        localStorage.setItem('adminLoggedIn', 'true')
        setIsLoggedIn(true)
        setIsAuthenticating(false)
      }, 1500)
    } else {
      alert('Invalid credentials. Please try again.\n\nFor demo purposes, use:\nUsername: admin\nPassword: admin123')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminLoggedIn')
    setIsLoggedIn(false)
    setUsername('')
    setPassword('')
  }

  const handleConfigAction = (configName) => {
    alert(`Configure action initiated for: ${configName}`)
  }

  const incidents = [
    {
      id: "INC2024001",
      title: "Medical Collapse",
      details: "John Smith (DTID: DT2024001) • Red Fort, Delhi",
      desc: "Tourist collapsed due to suspected cardiac arrest. Emergency response Alpha Unit dispatched. Critical response: 2m 14s.",
      status: "Active",
      statusClass: "status-active"
    },
    {
      id: "INC2024002",
      title: "Harassment Report",
      details: "Maria Garcia (DTID: DT2024002) • Old Delhi Market",
      desc: "Tourist reported verbal harassment. Local patrol officers responded. Incident resolved. Safety monitoring completed.",
      status: "Resolved",
      statusClass: "status-resolved"
    }
  ]

  const stats = [
    { label: "Total Tourist IDs Generated", value: "24,582" },
    { label: "Active Verified Guides", value: "1,247" },
    { label: "Emergency Responses Today", value: "3" },
    { label: "System Safety Score", value: "99.8%" }
  ]

  const sidebarItems = [
    { id: "overview", label: "Dashboard Overview", icon: "fa-chart-pie" },
    { id: "incidents", label: "Incident Tracking", icon: "fa-exclamation-triangle" },
    { id: "analytics", label: "Safety Analytics", icon: "fa-brain" },
    { id: "resources", label: "System Resources", icon: "fa-server" },
    { id: "settings", label: "Portal Settings", icon: "fa-cog" }
  ]

  return (
    <div className="admin-access-page">
      {!isLoggedIn ? (
        <div className="login-container" id="login-container">
          <div className="login-card">
            <div className="login-header">
              <div className="login-icon">
                <i className="fas fa-landmark"></i>
              </div>
              <h1 className="login-title">Tourism Department</h1>
              <p className="login-subtitle">Enter your credentials to access the tourism control portal</p>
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
                Password: <strong>admin123</strong>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="dashboard-content" id="dashboard-content">
          <Navbar showLogout={true} onLogout={handleLogout} />

          <div className="container">
            <div className="dashboard-header">
              <h1>Tourism Department Control Portal</h1>
              <p>Government monitoring, safety metrics, and infrastructure configurations</p>
            </div>

            <div className="stats-grid">
              {stats.map((stat, idx) => (
                <div key={idx} className="stat-card">
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="admin-layout">
              <div className="admin-sidebar">
                <ul className="admin-nav-list">
                  {sidebarItems.map((item) => (
                    <li 
                      key={item.id} 
                      className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <i className={`fas ${item.icon}`}></i>
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="admin-content">
                {activeTab === 'overview' && (
                  <div className="page active" id="overview">
                    <h2 className="page-title">Dashboard Overview</h2>
                    <p style={{ color: '#64748b', marginBottom: '20px' }}>
                      Welcome back, administrator. The system is operating normally. All security nodes are online, 
                      and blockchain consensus is active across all verification checkpoints.
                    </p>
                    <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #1e3a8a' }}>
                      <h3 style={{ marginBottom: '10px', color: '#1e3a8a' }}>Recent System Notification</h3>
                      <p style={{ color: '#475569', fontSize: '14px' }}>
                        The smart wearable geofencing network has been successfully extended around Chandni Chowk 
                        monitored boundaries. Border security threshold response triggers are now fully active.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'incidents' && (
                  <div className="page active" id="incidents">
                    <h2 className="page-title">Active Safety Incidents</h2>
                    {incidents.map((inc, idx) => (
                      <div key={idx} className="incident-card">
                        <div className="incident-header">
                          <span className="incident-title">{inc.title}</span>
                          <span className={`incident-status ${inc.statusClass}`}>{inc.status}</span>
                        </div>
                        <div className="incident-details">{inc.details}</div>
                        <p className="incident-desc">{inc.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'analytics' && (
                  <div className="page active" id="analytics">
                    <h2 className="page-title">Safety Anomaly Analytics</h2>
                    <p style={{ color: '#64748b', marginBottom: '20px' }}>
                      AI anomaly detection analysis dashboard. Tourist behavior metrics are normal.
                    </p>
                    <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      <p style={{ color: '#94a3b8' }}><i className="fas fa-chart-area fa-3x" style={{ display: 'block', margin: '0 auto 15px', textAlign: 'center' }}></i>AI Heatmap Visualizer Loading...</p>
                    </div>
                  </div>
                )}

                {activeTab === 'resources' && (
                  <div className="page active" id="resources">
                    <h2 className="page-title">System Infrastructure Resources</h2>
                    
                    <div className="resource-progress">
                      <div className="resource-header">
                        <span className="resource-name">CPU Core Usage</span>
                        <span className="resource-value">{cpu}%</span>
                      </div>
                      <div className="progress-bg">
                        <div className="progress-bar" style={{ width: `${cpu}%` }}></div>
                      </div>
                    </div>

                    <div className="resource-progress">
                      <div className="resource-header">
                        <span className="resource-name">RAM Memory Allocation</span>
                        <span className="resource-value">{memory}%</span>
                      </div>
                      <div className="progress-bg">
                        <div className={`progress-bar ${memory > 80 ? 'danger' : memory > 60 ? 'warning' : ''}`} style={{ width: `${memory}%` }}></div>
                      </div>
                    </div>

                    <div className="resource-progress">
                      <div className="resource-header">
                        <span className="resource-name">Decentralized Storage Capacity</span>
                        <span className="resource-value">{storage}%</span>
                      </div>
                      <div className="progress-bg">
                        <div className="progress-bar warning" style={{ width: `${storage}%` }}></div>
                      </div>
                    </div>

                    <div className="resource-progress">
                      <div className="resource-header">
                        <span className="resource-name">API Request Load</span>
                        <span className="resource-value">{network}%</span>
                      </div>
                      <div className="progress-bg">
                        <div className="progress-bar" style={{ width: `${network}%` }}></div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'settings' && (
                  <div className="page active" id="settings">
                    <h2 className="page-title">Portal Configurations</h2>
                    <ul className="config-list">
                      <li className="config-item">
                        <span className="config-name">Blockchain Node Settings</span>
                        <span className="config-action" onClick={() => handleConfigAction('Blockchain Node Settings')}>Edit</span>
                      </li>
                      <li className="config-item">
                        <span className="config-name">Push Notification Config</span>
                        <span className="config-action" onClick={() => handleConfigAction('Push Notification Config')}>Edit</span>
                      </li>
                      <li className="config-item">
                        <span className="config-name">Alert Thresholds</span>
                        <span className="config-action" onClick={() => handleConfigAction('Alert Thresholds')}>Set</span>
                      </li>
                      <li className="config-item">
                        <span className="config-name">Escalation Rules</span>
                        <span className="config-action" onClick={() => handleConfigAction('Escalation Rules')}>Configure</span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <Footer />
        </div>
      )}
    </div>
  )
}
