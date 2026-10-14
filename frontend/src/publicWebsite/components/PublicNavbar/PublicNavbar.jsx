import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

import "./PublicNavbar.css";
import logo from "../../../assets/logo.png"

function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className={`public-navbar ${scrolled ? "public-navbar--scrolled" : ""
        }`}
    >
      <div className="public-navbar__container">
        <Link
          to="/"
          className="public-navbar__logo"
          onClick={closeMenu}
          aria-label="EduLMS Home"
        >
          <img
            src={logo}
            alt="EduLMS"
            className="public-navbar__logo-image"
          />
        </Link>

        <nav className="public-navbar__nav">
          <Link to="/" className="public-navbar__link">
            Home
          </Link>

          <Link to="/features" className="public-navbar__link">
            Features
          </Link>

          <Link to="/how-it-works" className="public-navbar__link">
            How It Works
          </Link>

          <Link to="/about" className="public-navbar__link">
            About
          </Link>

          <Link to="/pricing" className="public-navbar__link">
            Pricing
          </Link>

          <Link to="/contact" className="public-navbar__link">
            Contact
          </Link>
          <Link to="/faq" className="public-navbar__link">
            FAQ
          </Link>

        </nav>

        <div className="public-navbar__actions">
          <Link to="/login" className="public-navbar__login">
            Login
          </Link>

          <Link to="/request-demo" className="public-navbar__demo">
            Request a Demo
          </Link>
        </div>

        <button
          type="button"
          className="public-navbar__menu-button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div
        className={`public-navbar__mobile ${menuOpen ? "public-navbar__mobile--open" : ""
          }`}
      >
        <nav className="public-navbar__mobile-nav">
          <Link
            to="/"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            Home
          </Link>

          <Link
            to="/features"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            Features
          </Link>

          <Link
            to="/how-it-works"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            How It Works
          </Link>

          <Link
            to="/about"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            About
          </Link>

          <Link
            to="/pricing"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            Pricing
          </Link>
          <Link
            to="/contact"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            Contact
          </Link>

          <Link
            to="/faq"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            FAQ
          </Link>

          <div className="public-navbar__mobile-actions">
            <Link
              to="/login"
              className="public-navbar__mobile-login"
              onClick={closeMenu}
            >
              Login
            </Link>

            <Link
              to="/request-demo"
              className="public-navbar__mobile-demo"
              onClick={closeMenu}
            >
              Request a Demo
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default PublicNavbar;