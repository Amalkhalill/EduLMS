import {
  Building2,
  Users,
  ShieldCheck,
  Workflow,
  LayoutDashboard,
  ArrowUpRight,
} from "lucide-react";

import "./WhyChooseUs.css";

function WhyChooseUs() {
  const benefits = [
    {
      icon: Building2,
      number: "01",
      title: "Built for Multiple Schools",
      description:
        "Manage multiple schools from one centralized platform while keeping each school's users and academic environment organized.",
    },
    {
      icon: ShieldCheck,
      number: "02",
      title: "Role-Based Access",
      description:
        "Administrators, teachers and students work with access aligned to their responsibilities within the LMS.",
    },
    {
      icon: Workflow,
      number: "03",
      title: "Connected School Operations",
      description:
        "Bring users, classes, subjects, assignments, attendance and other daily activities into one connected environment.",
    },
    {
      icon: LayoutDashboard,
      number: "04",
      title: "Clear, Focused Dashboards",
      description:
        "Give each role a structured view of the information and activities that are relevant to their work.",
    },
  ];

  const roles = [
    {
      icon: Users,
      role: "School Admin",
      title: "Manage the School",
      description:
        "Organize users, classes, subjects and everyday academic operations from one place.",
    },
    {
      icon: Workflow,
      role: "Teacher",
      title: "Manage Learning",
      description:
        "Work with assigned classes and subjects while creating and managing assignments.",
    },
    {
      icon: Users,
      role: "Student",
      title: "Stay Connected",
      description:
        "Access assigned learning activities, subjects, assignments and relevant school information.",
    },
  ];

  return (
    <section className="why-choose-us public-section">
      <div className="why-choose-us__glow why-choose-us__glow--one"></div>
      <div className="why-choose-us__glow why-choose-us__glow--two"></div>

      <div className="public-container">
        {/* Heading */}
        <div className="why-choose-us__heading">
          <div>
            <span className="why-choose-us__eyebrow">
              WHY EDULMS
            </span>

            <h2>
              Built Around the Way
              <span> Schools Actually Work</span>
            </h2>
          </div>

          <p>
            EduLMS connects school administration and learning
            activities in one structured environment, helping every
            role work with the information they need.
          </p>
        </div>

        {/* Benefits */}
        <div className="why-choose-us__benefits">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                className="why-choose-us__benefit"
                key={benefit.number}
              >
                <div className="why-choose-us__benefit-top">
                  <span>{benefit.number}</span>

                  <div className="why-choose-us__benefit-icon">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>

                  <ArrowUpRight
                    className="why-choose-us__benefit-arrow"
                    size={18}
                  />
                </div>

                <h3>{benefit.title}</h3>

                <p>{benefit.description}</p>
              </article>
            );
          })}
        </div>

        {/* Role Based Section */}
        <div className="why-choose-us__roles">
          <div className="why-choose-us__roles-heading">
            <span>ONE PLATFORM, DIFFERENT ROLES</span>

            <h3>
              Everyone gets the tools
              <br />
              <strong>they need.</strong>
            </h3>

            <p>
              A structured experience where school administrators,
              teachers and students each have a clear role within
              the LMS.
            </p>
          </div>

          <div className="why-choose-us__role-list">
            {roles.map((role, index) => {
              const Icon = role.icon;

              return (
                <div
                  className="why-choose-us__role"
                  key={role.role}
                >
                  <div className="why-choose-us__role-number">
                    0{index + 1}
                  </div>

                  <div className="why-choose-us__role-icon">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>

                  <div className="why-choose-us__role-content">
                    <span>{role.role}</span>
                    <h4>{role.title}</h4>
                    <p>{role.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;