import { Link } from 'react-router-dom'
import icon from '../assets/icon.png'
import '../css/Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <img src={icon} alt="" className="footer-brand-icon" />
              <span className="footer-brand-text">Gigvorax</span>
            </div>
            <p className="footer-tagline">
              Book bands, DJs, and solo artists for any event, anywhere.
            </p>
          </div>
          <div>
            <h4 className="footer-heading">For Clients</h4>
            <ul className="footer-list">
              <li><Link to="/search" className="footer-link">Find Talent</Link></li>
              <li><Link to="/how-it-works" className="footer-link">How Booking Works</Link></li>
              <li><Link to="/leaderboard" className="footer-link">Top Performers</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="footer-heading">For Performers</h4>
            <ul className="footer-list">
              <li><Link to="/signup" className="footer-link">Join as a Performer</Link></li>
              <li><Link to="/dashboard" className="footer-link">Manage Bookings</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="footer-heading">Company</h4>
            <ul className="footer-list">
              <li>Support</li>
              <li>Terms</li>
              <li>Privacy</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} Gigvorax. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
