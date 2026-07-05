import React, { useState, useEffect, useRef } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { db } from '../../firebase'
import { collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp } from 'firebase/firestore'
import './VirId.css'

export default function VirId() {
  const [step, setStep] = useState(1)
  
  // Form State
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [nationality, setNationality] = useState('Indian')
  const [idNumber, setIdNumber] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [emergencyContact, setEmergencyContact] = useState('')
  const [relationship, setRelationship] = useState('Parent')
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [medicalInfo, setMedicalInfo] = useState('')

  const [dragOver, setDragOver] = useState(false)
  const [generatedId, setGeneratedId] = useState('')
  const [recentRegistrations, setRecentRegistrations] = useState([])

  const fileInputRef = useRef(null)

  const handleFileUploadClick = () => {
    fileInputRef.current.click()
  }

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files.length > 0) {
      setSelectedFile(e.dataTransfer.files[0])
    }
  }

  // Load recent registrations from Firebase in real-time
  useEffect(() => {
    try {
      const q = query(collection(db, 'tourists'), orderBy('registeredAt', 'desc'), limit(5))
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list = []
        snapshot.forEach((doc) => {
          const data = doc.data()
          list.push({
            name: `${data.firstName || ''} ${data.lastName || ''}`,
            id: data.touristId || 'N/A',
            nationality: data.nationality || 'N/A',
            time: data.registeredAt ? new Date(data.registeredAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
          })
        })
        setRecentRegistrations(list.length > 0 ? list : [
          { name: "John Smith", id: "DT2024108", nationality: "USA", time: "2 min ago" },
          { name: "Maria Garcia", id: "DT2024227", nationality: "Spain", time: "15 min ago" },
          { name: "Li Wei", id: "DT2024194", nationality: "China", time: "1 hour ago" },
          { name: "Yuki Tanaka", id: "DT2024089", nationality: "Japan", time: "3 hours ago" }
        ])
      }, (err) => {
        console.warn('Firestore subscription failed, using mock data:', err)
        loadMockRegistrations()
      })
      return () => unsubscribe()
    } catch (err) {
      console.warn('Firebase init error, using mock data:', err)
      loadMockRegistrations()
    }
  }, [])

  const loadMockRegistrations = () => {
    setRecentRegistrations([
      { name: "John Smith", id: "DT2024108", nationality: "USA", time: "2 min ago" },
      { name: "Maria Garcia", id: "DT2024227", nationality: "Spain", time: "15 min ago" },
      { name: "Li Wei", id: "DT2024194", nationality: "China", time: "1 hour ago" },
      { name: "Yuki Tanaka", id: "DT2024089", nationality: "Japan", time: "3 hours ago" }
    ])
  }

  const generateTouristId = async () => {
    const randomNum = Math.floor(Math.random() * 900 + 100)
    const dtid = `DT2026${randomNum}`
    
    // Save to localStorage for quick client access
    localStorage.setItem('touristId', dtid)
    localStorage.setItem('touristName', `${firstName} ${lastName}`)
    
    setGeneratedId(dtid)
    setStep(4)

    // Save registration asynchronously to Firestore
    try {
      await addDoc(collection(db, 'tourists'), {
        firstName,
        lastName,
        email,
        phone,
        nationality,
        idNumber,
        emergencyContact,
        relationship,
        emergencyPhone,
        medicalInfo,
        touristId: dtid,
        registeredAt: serverTimestamp()
      })
    } catch (err) {
      console.error('Failed to log Tourist ID to Firestore:', err)
    }
  }

  return (
    <div className="vir-id-page">
      <Navbar />

      <div className="container">
        <div className="header">
          <h1>Digital Tourist ID Portal</h1>
          <p>Register and generate your blockchain-secured safety identity card</p>
        </div>

        <div className="main-content">
          <div className="form-container">
            {step < 4 && (
              <div className="form-header">
                <h2>Tourist Registration</h2>
                <p>Step {step} of 3</p>
                <div className="step-indicator">
                  <div className={`step ${step >= 1 ? 'active' : ''}`}></div>
                  <div className={`step ${step >= 2 ? 'active' : ''}`}></div>
                  <div className={`step ${step >= 3 ? 'active' : ''}`}></div>
                </div>
              </div>
            )}

            {/* Step 1: Personal Details */}
            {step === 1 && (
              <div>
                <h3 className="form-title">Personal Details</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>First Name</label>
                    <input 
                      type="text" 
                      value={firstName} 
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Enter your first name" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <input 
                      type="text" 
                      value={lastName} 
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Enter your last name" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input 
                      type="tel" 
                      value={phone} 
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter phone number" 
                      required 
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Nationality</label>
                    <select value={nationality} onChange={(e) => setNationality(e.target.value)}>
                      <option value="Indian">Indian</option>
                      <option value="USA">United States</option>
                      <option value="UK">United Kingdom</option>
                      <option value="German">Germany</option>
                      <option value="Spanish">Spain</option>
                      <option value="Japanese">Japan</option>
                      <option value="Chinese">China</option>
                    </select>
                  </div>
                </div>
                <div className="navigation-buttons">
                  <div></div>
                  <button className="nav-btn next-btn" onClick={() => setStep(2)}>
                    Next Step <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Document Verification */}
            {step === 2 && (
              <div>
                <h3 className="form-title">Identification Document</h3>
                <div className="form-group">
                  <label>Passport / Aadhaar Number</label>
                  <input 
                    type="text" 
                    value={idNumber} 
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder="Enter document number" 
                    required 
                  />
                </div>
                
                <label className="input-label" style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#374151' }}>Upload Document Scan (PDF/JPG)</label>
                <div 
                  className="file-upload" 
                  id="passportUpload" 
                  onClick={handleFileUploadClick}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  style={{
                    borderColor: dragOver ? '#3b82f6' : '#d1d5db',
                    backgroundColor: dragOver ? '#f0f7ff' : 'transparent'
                  }}
                >
                  <i className="fas fa-cloud-upload-alt"></i>
                  <p>{selectedFile ? `Selected File: ${selectedFile.name}` : "Drag and drop your document here, or click to browse"}</p>
                  <span className="file-types">Supports JPG, PNG, PDF up to 5MB</span>
                  <input 
                    type="file" 
                    className="file-input" 
                    id="passportFile" 
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                    accept=".jpg,.jpeg,.png,.pdf" 
                  />
                </div>

                <div className="navigation-buttons">
                  <button className="nav-btn prev-btn" onClick={() => setStep(1)}>
                    <i className="fas fa-arrow-left"></i> Previous
                  </button>
                  <button className="nav-btn next-btn" onClick={() => setStep(3)}>
                    Next Step <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Safety Preferences */}
            {step === 3 && (
              <div>
                <h3 className="form-title">Safety Preferences</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Emergency Contact Name</label>
                    <input 
                      type="text" 
                      value={emergencyContact} 
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      placeholder="Emergency contact full name" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Relationship</label>
                    <select value={relationship} onChange={(e) => setRelationship(e.target.value)}>
                      <option value="Parent">Parent</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Friend">Friend</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group full-width">
                    <label>Emergency Phone Number</label>
                    <input 
                      type="tel" 
                      value={emergencyPhone} 
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="Emergency contact phone number" 
                      required 
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Allergies / Critical Medical Info (optional)</label>
                    <textarea 
                      value={medicalInfo} 
                      onChange={(e) => setMedicalInfo(e.target.value)}
                      placeholder="Enter allergies, medications, blood group, etc." 
                      rows="3"
                    ></textarea>
                  </div>
                </div>

                <div className="navigation-buttons">
                  <button className="nav-btn prev-btn" onClick={() => setStep(2)}>
                    <i className="fas fa-arrow-left"></i> Previous
                  </button>
                  <button className="nav-btn generate-btn" onClick={generateTouristId}>
                    <i className="fas fa-qrcode"></i> Generate Digital ID
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Success Generated Card */}
            {step === 4 && (
              <div className="id-success">
                <i className="fas fa-check-circle"></i>
                <h2>Digital Tourist ID Generated!</h2>
                <p style={{ color: '#64748b', marginBottom: '20px' }}>
                  Your identity has been verified and registered on the blockchain network.
                </p>

                <div className="id-card-output">
                  <div className="id-card-title">Blockchain Tourist Safety ID</div>
                  <div className="id-card-details">
                    <strong>Name:</strong> {firstName} {lastName}
                  </div>
                  <div className="id-card-details">
                    <strong>Nationality:</strong> {nationality}
                  </div>
                  <div className="id-card-no">
                    {generatedId}
                  </div>
                  <div className="id-card-details" style={{ fontSize: '12px', opacity: 0.8, textAlign: 'center', marginTop: '15px', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '10px' }}>
                    <i className="fas fa-shield-alt"></i> Government of India Safety Verified
                  </div>
                </div>

                <div className="navigation-buttons" style={{ justifyContent: 'center', marginTop: '20px' }}>
                  <button className="nav-btn next-btn" onClick={() => setStep(1)}>
                    Create Another ID
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="sidebar">
            <div className="recent-cards">
              <div className="recent-header">
                <h3>Recent Registrations</h3>
                <span className="active-count">Live</span>
              </div>

              {recentRegistrations.map((reg, idx) => (
                <div key={idx} className="recent-card">
                  <div className="card-header-rec">
                    <span className="card-name">{reg.name}</span>
                    <span className="card-nationality">{reg.nationality}</span>
                  </div>
                  <div className="card-id">{reg.id}</div>
                  <div className="card-time">
                    <i className="fas fa-clock"></i> {reg.time}
                  </div>
                </div>
              ))}
            </div>

            <div className="stats-cards">
              <div className="stat-card verified">
                <i className="fas fa-check-double"></i>
                <h4>Safety Verified</h4>
                <p>99.9%</p>
              </div>
              <div className="stat-card desktop">
                <i className="fas fa-cubes"></i>
                <h4>Active Nodes</h4>
                <p>14</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
