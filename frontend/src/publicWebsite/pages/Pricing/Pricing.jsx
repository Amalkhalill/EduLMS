
import {
  Check,
  ArrowRight,
  Building2,
  School,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Pricing.css";

function Pricing() {
  const plans = [
    {
      icon: Building2,
      name: "School",
      label: "For individual schools",
      description:
        "A structured LMS environment for schools managing everyday academic operations.",
      featured: false,
      price: "Rs. 10,000",
      priceLabel: "per month",
      features: [
        "School management",
        "User & role management",
        "Classes & subjects",
        "Teacher management",
        "Student management",
        "Assignments & submissions",
        "Attendance management",
        "Dashboards & reports",
      ],
    },
    {
      icon: School,
      name: "Multi-School",
      label: "For growing school networks",
      description:
        "A centralized environment for managing multiple schools while keeping each school organized.",
      featured: true,
      price: "Rs. 25,000",
      priceLabel: "per month",
      features: [
        "Everything in School",
        "Multiple school management",
        "School-level data organization",
        "Centralized administration",
        "Role-based access",
        "Academic management",
        "Assignments & assessments",
        "Notifications & communication",
      ],
    },
    {
      icon: Sparkles,
      name: "Custom",
      label: "For specific requirements",
      description:
        "A flexible setup for organizations that need a tailored LMS environment.",
      featured: false,
      price: "Custom",
      priceLabel: "Pricing",
      features: [
        "Custom platform requirements",
        "School-specific configuration",
        "Role-based access",
        "Academic workflows",
        "Learning management features",
        "Administrative tools",
        "Reporting requirements",
        "Custom Integration",  // like if any one want add adnvance feature or third part integration 
      ],
    },
  ];

  return (
    <main className="pricing-page">
      {/* HERO SECTION */}
      <section className="pricing-page__hero">
        <div className="public-container">
          <div className="pricing-page__header">
            <span className="pricing-page__eyebrow">
              Flexible Plans
            </span>

            <h1>
              Choose the Right <span>LMS Setup</span> for Your School
            </h1>

            <p>
              Whether you manage one school or a growing school
              network, EduLMS provides a structured platform that
              can fit your organization's needs.
            </p>
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section className="pricing-page__content">
        <div className="public-container">
          <div className="pricing-page__intro">
            <span className="pricing-page__section-label">
              Simple & Flexible
            </span>

            <h2>Plans designed around your needs</h2>

            <p>
              Explore the available LMS setups and choose the
              one that best fits your organization's requirements.
            </p>
          </div>

          {/* PRICING CARDS */}
          <div className="pricing-page__grid">
            {plans.map((plan) => {
              const Icon = plan.icon;

              return (
                <article
                  className={`pricing-card ${
                    plan.featured
                      ? "pricing-card--featured"
                      : ""
                  }`}
                  key={plan.name}
                >
                  {plan.featured && (
                    <div className="pricing-card__badge">
                      Recommended for School Networks
                    </div>
                  )}

                  {/* CARD HEADER */}
                  <div className="pricing-card__top">
                    <div className="pricing-card__icon">
                      <Icon
                        size={23}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </div>

                    <span className="pricing-card__label">
                      {plan.label}
                    </span>

                    <h3>{plan.name}</h3>

                    <p>{plan.description}</p>
                  </div>

                  {/* PRICE */}
                  <div className="pricing-card__price">
                    <strong>{plan.price}</strong>
                    <span>{plan.priceLabel}</span>
                  </div>

                  {/* DIVIDER */}
                  <div
                    className="pricing-card__divider"
                    aria-hidden="true"
                  />

                  {/* FEATURES */}
                  <div className="pricing-card__features">
                    <span className="pricing-card__features-title">
                      What's included
                    </span>

                    <ul>
                      {plan.features.map((feature) => (
                        <li key={feature}>
                          <span className="pricing-card__check">
                            <Check
                              size={14}
                              strokeWidth={2.5}
                              aria-hidden="true"
                            />
                          </span>

                          <span className="pricing-card__feature-text">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          {/* BOTTOM CTA */}
          <div className="pricing-page__cta">
            <div className="pricing-page__cta-content">
              <span className="pricing-page__cta-eyebrow">
                Need a tailored solution?
              </span>

              <h2>
                Let's discuss what your school needs.
              </h2>

              <p>
                Explore how EduLMS can fit your school's
                management and learning workflows. Our team
                can discuss the setup that suits your needs.
              </p>
            </div>

            <Link
              to="/request-demo"
              className="pricing-page__cta-button"
            >
              Talk to Us
              <ArrowRight
                size={18}
                strokeWidth={2}
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Pricing;
