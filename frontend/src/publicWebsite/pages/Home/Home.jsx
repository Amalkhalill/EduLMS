import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";

import PublicNavbar from "../../components/PublicNavbar/PublicNavbar";
import PlatformIntro from "../../components/PlatformIntro/PlatformIntro";
import FeaturesPreview from "../../components/FeaturesPreview/FeaturesPreview";
import HowItWorks from "../../components/HowItWorks/HowItWorks";
import "../../styles/publicTheme.css";
import "../../styles/publicGlobal.css";
import "./Home.css";
import LmsPreview from "../../components/LmsPreview/LmsPreview";
import WhyChooseUs from "../../../pages/WhyChooseUs";

import lms2 from "../../../assets/lms2.jpg"
import lms from "../../../assets/lms.png"

function Home() {
  return (
    <div className="public-home">

      <PublicNavbar />

      <main>

        {/* ================= HERO ================= */}

        <section className="public-home__hero">

          <div className="public-container public-home__hero-container">

            {/* Hero Content */}

            <div className="public-home__hero-content">

              <div className="public-home__eyebrow">
                <span className="public-home__eyebrow-dot"></span>
                Modern Learning Management System
              </div>

              <h1 className="public-home__hero-title">
                Manage Your School
                <span> Smarter With EduLMS</span>
              </h1>

              <p className="public-home__hero-description">
                A centralized platform designed to help schools
                manage academics, teachers, students, assignments,
                attendance and everyday learning operations.
              </p>

              <div className="public-home__hero-actions">

                <Link
                  to="/request-demo"
                  className="public-home__primary-button"
                >
                  Request a Demo
                  <ArrowRight size={18} />
                </Link>

                <a
                  href="#lms-preview"
                  className="public-home__secondary-button"
                >
                  <Play size={16} />
                  Explore LMS
                </a>

              </div>

              <div className="public-home__hero-note">
                <span>✓</span>
                Built for schools, teachers and students
              </div>

            </div>

            {/* Hero Visual */}


            <div className="public-home__hero-visual">
              <div
                className="public-home__visual-glow"
                aria-hidden="true"
              />

              <img
                src={lms}
                alt="EduLMS super admin dashboard preview"
                className="public-home__hero-image"
                fetchPriority="high"
              />
            </div>


          </div>

        </section>

        <PlatformIntro />
        <FeaturesPreview />
        <HowItWorks />
        <LmsPreview />
        <WhyChooseUs />
      </main>

    </div>
  );
}

export default Home;