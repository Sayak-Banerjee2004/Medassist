import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

/**
 * Navbar Component - Main navigation header
 * Features:
 * - Active link highlighting
 * - Responsive mobile menu
 * - Semantic HTML structure
 */
export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: "Home", path: "/" },
    { label: "Book Appointment", path: "/book-appointment" },
    { label: "Emergency Check", path: "/emergency" },
    { label: "Hospitals", path: "/hospitals" },
    { label: "Dashboard", path: "/dashboard" }
  ];

  const isActiveLink = (path) => location.pathname === path;

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="navbar" role="banner">
      <div className="navbar-container">
        <Link to="/" className="logo" aria-label="MedAssist Home">
          <span className="logo-icon">🏥</span>
          <span className="logo-text">MedAssist</span>
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          className={`mobile-menu-toggle ${isMobileMenuOpen ? "active" : ""}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle mobile menu"
          aria-expanded={isMobileMenuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Navigation Menu */}
        <nav
          className={`nav-menu ${isMobileMenuOpen ? "active" : ""}`}
          role="navigation"
          aria-label="Main navigation"
        >
          <ul className="nav-list">
            {navLinks.map((link) => (
              <li key={link.path} className="nav-item">
                <Link
                  to={link.path}
                  className={`nav-link ${isActiveLink(link.path) ? "active" : ""}`}
                  onClick={closeMobileMenu}
                  aria-current={isActiveLink(link.path) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="nav-item">
              <Link
                to="/login"
                className="btn-outline nav-link"
                onClick={closeMobileMenu}
                aria-label="Login to MedAssist"
              >
                Login
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

