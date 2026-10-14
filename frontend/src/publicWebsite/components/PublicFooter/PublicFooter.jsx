import { Link } from "react-router-dom";

import "./PublicFooter.css";
import logo from "../../../assets/logo.png"

function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer__main public-container">

        {/* Brand */}
        <div className="public-footer__brand">
          <Link to="/" className="public-footer__logo">
            

            <span className="public-footer__logo-text">
             <img src={logo} alt="" />
            </span>
          </Link>

          <p className="public-footer__description">
            A modern learning management platform designed to help
            schools manage their academic operations, users and
            everyday learning activities from one centralized system.
          </p>

          {/* <Link
            to="/request-demo"
            className="public-footer__demo-link"
          >
            Request a Demo

            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M5 12h14M13 6l6 6-6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link> */}
        </div>

        {/* Platform */}
        <div className="public-footer__column">
          <h3>Platform</h3>

          <Link to="/features">Features</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/faq">FAQ</Link>
        </div>

        {/* Company */}
        <div className="public-footer__column">
          <h3>Company</h3>

          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/request-demo">Request a Demo</Link>
        </div>

        {/* Contact */}

        <div className="public-footer__column public-footer__contact">
          <h3>Get in Touch</h3>

          <p>
            Have questions about EduLMS or planning a
            multi-school setup? We’d be happy to help.
          </p>

          <Link to="/contact" className="public-footer__contact-link">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <rect
                x="3"
                y="5"
                width="18"
                height="14"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="m4 7 8 6 8-6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Contact Us</span>
          </Link>

          <div className="public-footer__socials" aria-label="Social media links">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="public-footer__social-icon"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  d="M14 8h3V4h-3c-3.3 0-5 1.7-5 5v3H6v4h3v8h4v-8h3.5l.5-4H13V9c0-.7.3-1 1-1Z"
                  fill="currentColor"
                />
              </svg>
            </a>

            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="public-footer__social-icon"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  d="M6.5 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM4 10h5v10H4V10Zm8 0h4.5v1.4h.1c.6-1 2-2.1 4.1-2.1 4.4 0 5.3 2.9 5.3 6.8V20h-5v-3.6c0-.9 0-2-1.2-2s-1.4.9-1.4 1.9V20h-5V10Z"
                  transform="translate(-1)"
                  fill="currentColor"
                />
              </svg>
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="public-footer__social-icon"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
            </a>
          </div>
        </div>

      </div>

      {/* Bottom */}
      <div className="public-footer__bottom">
        <div className="public-container public-footer__bottom-inner">

          <p>
            © {new Date().getFullYear()} EduLMS. All rights reserved.
          </p>

          <div className="public-footer__legal">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms & Conditions</Link>
          </div>

        </div>
      </div>
    </footer>
  );
}

export default PublicFooter;