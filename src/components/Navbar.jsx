import React from 'react'
import { Link, NavLink } from 'react-router-dom'
import './Navbar.css'

export default function Navbar({ activePage, showLogout, onLogout }) {
  // Mobile dropdown toggle function
  const handleDropdownClick = (e) => {
    if (window.innerWidth < 900) {
      const dropdown = e.currentTarget.nextElementSibling;
      if (dropdown.style.display === 'block') {
        dropdown.style.display = 'none';
      } else {
        dropdown.style.display = 'block';
      }
    }
  }

  return (
    <header style={{ width: '100%' }}>
      <nav className="navbar">
        <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
          <i className="fas fa-shield-alt"></i>
          Tourist <span>Safety</span>
        </Link>
        <ul className="nav-links">
          <li>
            <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
              <i className="fas fa-home"></i> Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/touristplace" className={({ isActive }) => isActive ? 'active' : ''}>
              <i className="fas fa-map-marked-alt"></i> Tourist Places
            </NavLink>
          </li>
          <li className="dropdown">
            <a href="#" onClick={(e) => { e.preventDefault(); handleDropdownClick(e); }}>
              <i className="fas fa-concierge-bell"></i> Tourist Services ▾
            </a>
            <ul className="dropdown-menu">
              <li>
                <Link to="/logguide">
                  <i className="fas fa-map-marked-alt"></i> Guides
                </Link>
              </li>
              <li>
                <Link to="/travel">
                  <i className="fas fa-bus"></i> Transport
                </Link>
              </li>
              <li>
                <Link to="/emergency">
                  <i className="fas fa-ambulance"></i> Emergency
                </Link>
              </li>
            </ul>
          </li>
          <li className="dropdown">
            <a href="#" onClick={(e) => { e.preventDefault(); handleDropdownClick(e); }}>
              <i className="fas fa-user-shield"></i> Authorities ▾
            </a>
            <ul className="dropdown-menu">
              <li>
                <Link to="/policedash">
                  <i className="fas fa-tachometer-alt"></i> Police Dashboard
                </Link>
              </li>
              <li>
                <Link to="/adminaccess">
                  <i className="fas fa-landmark"></i> Tourism Department
                </Link>
              </li>
              <li>
                <Link to="/addplace">
                  <i className="fas fa-file-alt"></i> Tourist Place Management
                </Link>
              </li>
            </ul>
          </li>
          <li>
            <NavLink to="/iotint" className={({ isActive }) => isActive ? 'active' : ''}>
              <i className="fas fa-microchip"></i> IoT Integration
            </NavLink>
          </li>
        </ul>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          {showLogout ? (
            <button className="login-btn-nav" onClick={onLogout}>
              <i className="fas fa-sign-out-alt"></i> Logout
            </button>
          ) : (
            <Link to="/logguide" style={{ textDecoration: 'none' }}>
              <button className="login-btn">
                <i className="fas fa-sign-in-alt"></i> Login
              </button>
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
