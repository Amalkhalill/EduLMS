import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link,NavLink } from "react-router-dom";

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
        <NavLink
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
        </NavLink>

        <nav className="public-navbar__nav">
          <NavLink to="/" end className="public-navbar__link">
            Home
          </NavLink>

          <NavLink to="/features" className="public-navbar__link">
            Features
          </NavLink>

          <NavLink to="/how-it-works" className="public-navbar__link">
            How It Works
          </NavLink>

          <NavLink to="/about" className="public-navbar__link">
            About
          </NavLink>

          <NavLink to="/pricing" className="public-navbar__link">
            Pricing
          </NavLink>

          <NavLink to="/contact" className="public-navbar__link">
            Contact
          </NavLink>
          <NavLink to="/faq" className="public-navbar__link">
            FAQ
          </NavLink>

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
          <NavLink
            to="/"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            Home
          </NavLink>

          <NavLink
            to="/features"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            Features
          </NavLink>

          <NavLink
            to="/how-it-works"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            How It Works
          </NavLink>

          <NavLink
            to="/about"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            About
          </NavLink>

          <NavLink
            to="/pricing"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            Pricing
          </NavLink>
          <NavLink
            to="/contact"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            Contact
          </NavLink>

          <NavLink
            to="/faq"
            className="public-navbar__mobile-link"
            onClick={closeMenu}
          >
            FAQ
          </NavLink>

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