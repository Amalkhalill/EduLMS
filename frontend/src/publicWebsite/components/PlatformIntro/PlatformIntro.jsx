import {
  Building2,
  ShieldCheck,
  Users,
  ArrowUpRight,
} from "lucide-react";

import "./PlatformIntro.css";
import superadmin from "../../../assets/super admin.png"

function PlatformIntro() {
  const highlights = [
    {
      icon: Building2,
      title: "Multi-School Management",
      description:
        "Manage multiple schools from one centralized platform while keeping each school's data and operations organized.",
    },
    {
      icon: Users,
      title: "Connected Users",
      description:
        "Bring administrators, teachers and students together in one structured learning environment.",
    },
    {
      icon: ShieldCheck,
      title: "Role-Based Security",
      description:
        "Give every user access according to their role and responsibilities within the LMS.",
    },
  ];

  return (
    <section className="platform-intro">
      {/* Decorative background */}
      <div className="platform-intro__glow platform-intro__glow--one"></div>
      <div className="platform-intro__glow platform-intro__glow--two"></div>

      <div className="public-container">
        <div className="platform-intro__layout">
          {/* LEFT CONTENT */}

          <div className="platform-intro__heading">
            <div className="platform-intro__label">
              <span></span>
              Built for Modern Schools
            </div>

            <h2>
              One LMS.
              <br />
              <span>Multiple Schools.</span>
            </h2>

            <p>
              EduLMS brings school management and learning activities
              together in one organized platform, helping schools
              simplify everyday academic operations.
            </p>

            <div className="platform-intro__stats">
              <div className="platform-intro__stat">
                <strong>01</strong>
                <span>Centralized Platform</span>
              </div>

              <div className="platform-intro__stat">
                <strong>02</strong>
                <span>Role-Based Access</span>
              </div>

              <div className="platform-intro__stat">
                <strong>03</strong>
                <span>Connected Users</span>
              </div>
            </div>
          </div>

          {/* RIGHT VISUAL */}

          <div className="platform-intro__visual">
           <img src={superadmin} alt="" />
          </div>
        </div>

        {/* HIGHLIGHT CARDS */}

        <div className="platform-intro__cards">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <article
                className="platform-intro__card"
                key={item.title}
              >
                {/* <div className="platform-intro__card-number">
                  
                </div> */}

                <div className="platform-intro__card-top">
                  <div className="platform-intro__icon">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>

                  {/* <ArrowUpRight
                    className="platform-intro__arrow"
                    size={19}
                  /> */}
                </div>

                <h3>{item.title}</h3>

                <p>{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default PlatformIntro;