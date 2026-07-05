import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home/Home'
import TouristPlaces from './pages/TouristPlaces/TouristPlaces'
import Emergency from './pages/Emergency/Emergency'
import LogGuide from './pages/LogGuide/LogGuide'
import Travel from './pages/Travel/Travel'
import PoliceDash from './pages/PoliceDash/PoliceDash'
import AdminAccess from './pages/AdminAccess/AdminAccess'
import AddPlace from './pages/AddPlace/AddPlace'
import IotInt from './pages/IotInt/IotInt'
import VirId from './pages/VirId/VirId'
import MobileInterface from './pages/MobileInterface/MobileInterface'
import Chatbot from './components/Chatbot'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/touristplace" element={<TouristPlaces />} />
        {/* Support redirect for typo link from original files */}
        <Route path="/touristplaces" element={<Navigate to="/touristplace" replace />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/logguide" element={<LogGuide />} />
        <Route path="/travel" element={<Travel />} />
        <Route path="/policedash" element={<PoliceDash />} />
        <Route path="/adminaccess" element={<AdminAccess />} />
        <Route path="/addplace" element={<AddPlace />} />
        <Route path="/iotint" element={<IotInt />} />
        <Route path="/virid" element={<VirId />} />
        <Route path="/mobileinterface" element={<MobileInterface />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Chatbot />
    </Router>
  )
}

export default App
