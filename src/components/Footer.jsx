import React from 'react'
import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer>
      <div className="footer-content">
        <div className="footer-column">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/"><i className="fas fa-home"></i> Home</Link></li>
            <li><Link to="/virid"><i className="fas fa-id-card"></i> Digital ID</Link></li>
            <li><Link to="/mobileinterface"><i className="fas fa-mobile-alt"></i> Mobile App</Link></li>
            <li><Link to="/"><i className="fas fa-shield-alt"></i> Security</Link></li>
          </ul>
        </div>
        <div className="footer-column">
          <h3>Services</h3>
          <ul>
            <li><Link to="/logguide"><i className="fas fa-map-marked-alt"></i> Tourist Guides</Link></li>
            <li><Link to="/travel"><i className="fas fa-bus"></i> Transport</Link></li>
            <li><Link to="/emergency"><i className="fas fa-ambulance"></i> Emergency</Link></li>
            <li><Link to="/"><i className="fas fa-hotel"></i> Accommodation</Link></li>
          </ul>
        </div>
        <div className="footer-column">
          <h3>Resources</h3>
          <ul>
            <li><Link to="/"><i className="fas fa-file-alt"></i> Documentation</Link></li>
            <li><Link to="/"><i className="fas fa-book"></i> Guides</Link></li>
            <li><Link to="/"><i className="fas fa-question-circle"></i> FAQ</Link></li>
            <li><Link to="/"><i className="fas fa-newspaper"></i> Blog</Link></li>
          </ul>
        </div>
        <div className="footer-column">
          <h3>Contact</h3>
          <ul>
            <li><a href="mailto:support@touristsafety.gov.in"><i class="fas fa-envelope"></i> support@touristsafety.gov.in</a></li>
            <li><a href="tel:+911800XXXXXX"><i class="fas fa-phone"></i> +91 1800-XXX-XXXX</a></li>
            <li><a href="#"><i class="fas fa-map-marker-alt"></i> New Delhi, India</a></li>
            <li><a href="#"><i class="fas fa-comments"></i> Live Chat</a></li>
          </ul>
        </div>
      </div>
      <div className="copyright">
        <p>&copy; {new Date().getFullYear()} Smart Tourist Safety Monitoring System. Government of India Initiative. All rights reserved.</p>
      </div>
    </footer>
  )
}
