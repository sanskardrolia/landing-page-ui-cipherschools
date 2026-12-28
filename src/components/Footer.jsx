import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ALUMNI } from '../alumni/alumniData';
import './Footer.css';

// three alumni faces for the footer CTA
const FACES = ALUMNI.filter((a) => a.photo).slice(2, 5);

const Footer = () => {
  const location = useLocation();
  const onAlumni = location.pathname === '/alumni';

  return (
    <footer className="footer-wrapper">
      {/* Alumni CTA (hidden on the alumni page itself) */}
      {!onAlumni && (
        <div className="footer-alumni">
          <div className="container footer-alumni-inner">
            <div className="footer-alumni-copy">
              <span className="footer-alumni-faces" aria-hidden="true">
                {FACES.map((a) => <img key={a.name} src={a.photo} alt="" loading="lazy" />)}
              </span>
              <div>
                <b>Studied with CipherSchools?</b>
                <span>Join {ALUMNI.length}+ alumni, and help the next batch get placed.</span>
              </div>
            </div>
            <Link to="/alumni" className="footer-alumni-cta">Meet our alumni <ArrowRight size={16} /></Link>
          </div>
        </div>
      )}

      {/* Main Footer */}
      <div className="main-footer">
        <div className="container">
          <div className="footer-grid">
            
            <div className="footer-brand">
              <span className="logo-text">CipherSchools</span>
              <p className="brand-desc">
                Helping students become industry-ready builders through structured learning, practice, and real-world experiences.
              </p>
            </div>

            <div className="footer-links-group">
              <h4>Products</h4>
              <ul>
                <li><a href="#">LMS Platform</a></li>
                <li><a href="#">CipherLabs</a></li>
                <li><a href="#">Resume Builder</a></li>
                <li><a href="#">Online Compiler</a></li>
              </ul>
            </div>

            <div className="footer-links-group">
              <h4>Programs</h4>
              <ul>
                <li><a href="#">For Students</a></li>
                <li><a href="#">For Universities</a></li>
                <li><a href="#">Campus Ambasssadors</a></li>
                <li><a href="#">Community Events</a></li>
              </ul>
            </div>

            <div className="footer-links-group">
              <h4>Company</h4>
              <ul>
                <li><Link to="/about-us">About Us</Link></li>
                <li><Link to="/alumni">Alumni</Link></li>
                <li><a href="#">Careers</a></li>
                <li><Link to="/contact">Contact</Link></li>
                <li><a href="#">Privacy Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} CipherSchools. All rights reserved.</p>
            <div className="social-links">
              <a href="#">Twitter</a>
              <a href="#">LinkedIn</a>
              <a href="#">Instagram</a>
            </div>
          </div>
        </div>
      </div>

      {/* ── CIPHERSCHOOLS Massive Display Footer Banner ── */}
      <div className="beyond-edtech-footer-banner">
        <svg className="beyond-watermark-svg" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMid meet">
          <text 
            x="50%" 
            y="50%" 
            textAnchor="middle" 
            dominantBaseline="central"
            className="beyond-watermark-text"
          >
            CIPHERSCHOOLS
          </text>
        </svg>
        <span className="beyond-footer-tagline">#Beyond Ed-tech</span>
      </div>
    </footer>
  );
};

export default Footer;
