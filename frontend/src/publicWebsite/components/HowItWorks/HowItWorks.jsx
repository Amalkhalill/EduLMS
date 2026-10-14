import {
  Send,
  ShieldCheck,
  LogIn,
  School,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./HowItWorks.css";

function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: Send,
      title: "Request a Demo",
      description:
        "Tell us about your school and request a personalized introduction to the EduLMS platform.",
    },
    {
      number: "02",
      icon: ShieldCheck,
      title: "Request Review",
      description:
        "Your demo request is reviewed by the platform administrator before access is prepared.",
    },
    {
      number: "03",
      icon: LogIn,
      title: "Explore the LMS",
      description:
        "Receive access to explore the platform and see how its features fit your school's needs.",
    },
    {
      number: "04",
      icon: School,
      title: "Run Your School",
      description:
        "Manage users, academics, assignments and everyday school activities through one connected platform.",
    },
  ];

  return (
    <section className="how-it-works public-section">
      <div className="how-it-works__glow how-it-works__glow--one"></div>
      <div className="how-it-works__glow how-it-works__glow--two"></div>

      <div className="public-container">
        {/* Heading */}
        <div className="how-it-works__heading">
          <span className="how-it-works__eyebrow">
            HOW EDULMS WORKS
          </span>

          <h2>
            From Your First Request to
            <span> Everyday School Management</span>
          </h2>

          <p>
            EduLMS gives schools a simple path from discovering the
            platform to managing their users, academics and learning
            activities in one organized environment.
          </p>
        </div>

        {/* Steps */}
        <div className="how-it-works__steps">
          {steps.map((step, index) => {
            const Icon = step.icon;
            

            return (
              <article
                className="how-it-works__step"
                key={step.number}
              >
                <div className="how-it-works__step-top">
                  <span className="how-it-works__number">
                    {/* {step.number} */}
                  </span>

                  <div className="how-it-works__icon">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>
                </div>

                <div className="how-it-works__step-content">
                  <h3>{step.title}</h3>

                  <p>{step.description}</p>
                </div>

                {index < steps.length - 1 && (
                  <div className="how-it-works__arrow">
                    <ArrowRight size={16} strokeWidth={2} />
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* CTA */}
        <div className="how-it-works__cta">
          <div className="how-it-works__cta-content">
            <span>READY TO GET STARTED?</span>

            <h3>
              See how EduLMS can simplify your school's daily
              operations.
            </h3>

            <p>
              Explore the platform and discover a more organized way
              to manage your school.
            </p>
          </div>

          <Link
            to="/request-demo"
            className="how-it-works__cta-button"
          >
            Request a Demo
            <ArrowRight size={17} strokeWidth={2} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;