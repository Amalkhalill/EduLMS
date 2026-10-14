import {
  GraduationCap,
  Users,
  ClipboardCheck,
  MessageSquare,
  BarChart3,
  Building2,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./FeaturesPreview.css";

function FeaturesPreview() {
  const featureGroups = [
    {
      icon: Users,
      title: "Users & Roles",
      description:
        "Manage administrators, teachers and students with structured role-based access.",
    },
    {
      icon: GraduationCap,
      title: "Academic Management",
      description:
        "Organize classes, subjects, sections and student enrollment from one platform.",
    },
    {
      icon: ClipboardCheck,
      title: "Assignments & Assessment",
      description:
        "Create assignments, collect submissions and manage assessment workflows efficiently.",
    },
    {
      icon: MessageSquare,
      title: "Communication",
      description:
        "Keep your school community connected through announcements and notifications.",
    },
    {
      icon: BarChart3,
      title: "Dashboards & Reports",
      description:
        "Give each role a clear view of the information and activities that matter most.",
    },
  ];

  return (
    <section className="features-preview public-section">
      <div className="public-container">

        {/* =========================
            SECTION HEADING
        ========================= */}

        <div className="features-preview__heading">
          <div>
            <span className="features-preview__eyebrow">
              POWERFUL LMS FEATURES
            </span>

            <h2>
              Everything Your School Needs
              <span> In One Platform</span>
            </h2>
          </div>

          <p>
            From managing multiple schools and users to handling academics,
            assignments and communication, EduLMS brings essential school
            operations into one connected environment.
          </p>
        </div>

        {/* =========================
            FEATURED MULTI-TENANT FEATURE
        ========================= */}

        <div className="features-preview__featured">

          <div className="features-preview__featured-content">

            <div className="features-preview__icon features-preview__icon--large">
              <Building2 size={26} strokeWidth={1.8} />
            </div>

            <span className="features-preview__label">
              MULTI-TENANT LMS
            </span>

            <h3>
              One Platform.
              <br />
              Every School, Organized.
            </h3>

            <p>
              Manage multiple schools through a centralized LMS while keeping
              each school's users, academics and activities within its own
              organized environment.
            </p>

            <Link
              to="/features"
              className="features-preview__link"
            >
              Explore all features
              <ArrowRight size={17} />
            </Link>

          </div>

          {/* =========================
              PLATFORM VISUAL
          ========================= */}

          <div className="features-preview__visual">

            <div className="features-preview__visual-header">

              <div>
                <span>Multi-School Platform</span>
                <strong>School Overview</strong>
              </div>

              <div className="features-preview__status">
                <span></span>
                Active
              </div>

            </div>

            <div className="features-preview__school-grid">

              <div className="features-preview__school-card">
                <div className="features-preview__school-top">
                  <Building2 size={17} />
                  <span>School</span>
                </div>

                <strong>School A</strong>

                <small>
                  Organized school environment
                </small>
              </div>

              <div className="features-preview__school-card">
                <div className="features-preview__school-top">
                  <Users size={17} />
                  <span>Users</span>
                </div>

                <strong>Teachers & Students</strong>

                <small>
                  Role-based access
                </small>
              </div>

              <div className="features-preview__school-card">
                <div className="features-preview__school-top">
                  <GraduationCap size={17} />
                  <span>Academics</span>
                </div>

                <strong>Classes & Subjects</strong>

                <small>
                  Centralized academic management
                </small>
              </div>

            </div>

            <div className="features-preview__visual-footer">

              <div>
                <span>Platform Structure</span>
                <strong>Centralized Management</strong>
              </div>

              <div className="features-preview__bars">
                <i></i>
                <i></i>
                <i></i>
                <i></i>
                <i></i>
                <i></i>
                <i></i>
              </div>

            </div>

          </div>
        </div>

        {/* =========================
            FEATURE CARDS
        ========================= */}

        <div className="features-preview__grid">

          {featureGroups.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                className="features-preview__card"
                key={feature.title}
              >
                <div className="features-preview__icon">
                  <Icon size={21} strokeWidth={1.8} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <Link to="/features">
                  Learn more
                  <ArrowRight size={15} />
                </Link>
              </article>
            );
          })}

        </div>

      </div>
    </section>
  );
}

export default FeaturesPreview;