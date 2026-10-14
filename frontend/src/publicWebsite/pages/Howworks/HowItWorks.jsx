import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  School,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./HowItWorks.css";
import lms from "../../../assets/lms.png"

const platformWorkflow = [
  {
    number: "01",
    title: "Create Your School",
    description:
      "EduLMS starts by creating an organized school environment where each school's information, users and academic activity remain structured.",
    icon: School,
    points: [
      "Create a dedicated school environment",
      "Manage school information and settings",
      "Keep school data organized",
    ],
  },
  {
    number: "02",
    title: "Set Up Users & Roles",
    description:
      "Bring administrators, teachers and students into the platform with role-based access designed around their responsibilities.",
    icon: Users,
    points: [
      "Add teachers and students",
      "Assign users to the right roles",
      "Control access through permissions",
    ],
  },
  {
    number: "03",
    title: "Build Academic Structure",
    description:
      "The school organizes its academic environment through classes, subjects and teacher assignments before daily learning begins.",
    icon: BookOpen,
    points: [
      "Create classes",
      "Create and manage subjects",
      "Assign teachers to academic areas",
    ],
  },
  {
    number: "04",
    title: "Run Daily Academic Work",
    description:
      "Teachers and administrators manage the everyday academic workflow through assignments, attendance, timetable and assessments.",
    icon: ClipboardCheck,
    points: [
      "Manage timetable and attendance",
      "Create assignments and assessments",
      "Monitor academic activity",
    ],
  },
  {
    number: "05",
    title: "Learn, Communicate & Monitor",
    description:
      "Students access their learning environment while schools use communication, dashboards and reports to stay informed.",
    icon: GraduationCap,
    points: [
      "Students access their learning work",
      "Share announcements and updates",
      "Track activity through dashboards and reports",
    ],
  },
];

const dashboardRoles = [
  {
    number: "01",
    role: "SCHOOL ADMIN",
    title: "Organize & Manage",
    description:
      "The School Admin manages the school's users, academic structure and everyday school activities from one focused workspace.",
    icon: LayoutDashboard,
    accent: "admin",
    features: [
      "Manage teachers & students",
      "Create classes and subjects",
      "Manage assignments & academics",
      "Monitor school activities",
      "Manage announcements & communication",
    ],
    flow: ["Users", "Classes", "Subjects", "Activities", "Monitoring"],
  },
  {
    number: "02",
    role: "TEACHER",
    title: "Teach & Evaluate",
    description:
      "Teachers use their dashboard to manage assigned classes, create academic work and follow student progress.",
    icon: GraduationCap,
    accent: "teacher",
    features: [
      "View assigned classes & subjects",
      "Create and manage assignments",
      "Review student submissions",
      "Track student progress",
      "Communicate with students",
    ],
    flow: ["Classes", "Subjects", "Assignments", "Submissions", "Progress"],
  },
  {
    number: "03",
    role: "STUDENT",
    title: "Learn & Track",
    description:
      "Students get a focused learning space where they can access their classes, complete work and follow their academic activity.",
    icon: BookOpen,
    accent: "student",
    features: [
      "View enrolled classes & subjects",
      "See assigned academic work",
      "Submit assignments",
      "View feedback and results",
      "Track learning activity",
    ],
    flow: ["Classes", "Subjects", "Assignments", "Submission", "Results"],
  },
];

function HowItWorks() {
  return (
    <main className="how-it-works-page">
      {/* HERO */}
      <section className="how-it-works-page__hero">
        <div className="public-container how-it-works-page__hero-inner">
          <div className="how-it-works-page__hero-content">
            <span className="how-it-works-page__eyebrow">
              HOW EDULMS WORKS
            </span>

            <h1>One Platform. Every School. Connected Workflows.</h1>

            <p>
              EduLMS connects school administration, teaching and student
              learning through dedicated workspaces, shared academic
              structure and organized school workflows.
            </p>

            <div className="how-it-works-page__hero-actions">
              <Link
                to="/features"
                className="how-it-works-page__button how-it-works-page__button--primary"
              >
                Explore Features
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/request-demo"
                className="how-it-works-page__button how-it-works-page__button--secondary"
              >
                Request a Demo
              </Link>
            </div>

            
          </div>

         
        </div>
      </section>

      {/* PLATFORM WORKFLOW */}
      <section className="how-it-works-page__section how-it-works-page__workflow">
        <div className="public-container">
          <div className="section-heading section-heading--center">
            <span className="section-eyebrow">THE SCHOOL WORKFLOW</span>

            <h2>From School Setup to Everyday Learning</h2>

            <p>
              EduLMS follows the natural journey of a school, from setting up
              its environment and users to managing academics, learning and
              school-wide activity.
            </p>
          </div>

          <div className="how-it-works-page__workflow-grid">
            {platformWorkflow.map((step) => {
              const Icon = step.icon;

              return (
                <article
                  className="how-it-works-page__workflow-card"
                  key={step.number}
                >
                  <div className="how-it-works-page__workflow-top">
                    <div className="how-it-works-page__workflow-icon">
                      <Icon size={22} />
                    </div>

                    {/* <span>{step.number}</span> */}
                  </div>

                  <h3>{step.title}</h3>

                  <p>{step.description}</p>

                  <div className="how-it-works-page__workflow-points">
                    {step.points.map((point) => (
                      <div
                        className="how-it-works-page__workflow-point"
                        key={point}
                      >
                        <CheckCircle2 size={15} />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          {/* <div className="how-it-works-page__workflow-line">
            <span>School</span>
            <ArrowRight size={16} />
            <span>Roles</span>
            <ArrowRight size={16} />
            <span>Academics</span>
            <ArrowRight size={16} />
            <span>Daily Work</span>
            <ArrowRight size={16} />
            <span>Learning</span>
          </div> */}
        </div>
      </section>

      {/* MULTI-TENANT */}
      <section className="how-it-works-page__section how-it-works-page__multi-tenant">
        <div className="public-container">
          <div className="how-it-works-page__multi-tenant-grid">
            <div className="how-it-works-page__multi-tenant-content">
              <span className="section-eyebrow">MULTI-TENANT BY DESIGN</span>

              <h2>One Platform. Multiple Schools. Organized Environments.</h2>

              <p>
                EduLMS is designed so multiple schools can operate on the same
                platform while keeping each school's users, academics and
                activity organized within its own environment.
              </p>

              <div className="how-it-works-page__multi-tenant-points">
                <div>
                  <CheckCircle2 size={16} />
                  <span>Each school has its own organized environment</span>
                </div>

                <div>
                  <CheckCircle2 size={16} />
                  <span>School users work within their assigned school</span>
                </div>

                <div>
                  <CheckCircle2 size={16} />
                  <span>Super Admin has centralized platform oversight</span>
                </div>
              </div>
            </div>

            <div className="how-it-works-page__tenant-visual">
             <img src={lms} alt="" />
            </div>
          </div>
        </div>
      </section>

      {/* DASHBOARDS */}
      <section className="how-it-works-page__section how-it-works-page__dashboards">
        <div className="public-container">
          <div className="section-heading section-heading--center section-heading--light">
            <span className="section-eyebrow">HOW USERS WORK</span>

            <h2>Focused Workspaces for Every School Role</h2>

            <p>
              Each role gets a focused experience while staying connected to
              the same school structure and academic workflow.
            </p>
          </div>

          <div className="how-it-works-page__role-grid">
            {dashboardRoles.map((role) => {
              const Icon = role.icon;

              return (
                <article
                  className={`how-it-works-page__role-card how-it-works-page__role-card--${role.accent}`}
                  key={role.number}
                >
                  <div className="how-it-works-page__role-header">
                    <div className="how-it-works-page__role-icon">
                      <Icon size={24} />
                    </div>

                    <span>{role.number}</span>
                  </div>

                  <div className="how-it-works-page__role-label">
                    {role.role}
                  </div>

                  <h3>{role.title}</h3>

                  <p className="how-it-works-page__role-description">
                    {role.description}
                  </p>

                  <div className="how-it-works-page__role-features">
                    {role.features.map((feature) => (
                      <div
                        className="how-it-works-page__role-feature"
                        key={feature}
                      >
                        <CheckCircle2 size={16} />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* <div className="how-it-works-page__role-flow">
                    {role.flow.map((item, index) => (
                      <div
                        className="how-it-works-page__role-flow-item"
                        key={item}
                      >
                        <span>{item}</span>

                        {index < role.flow.length - 1 && (
                          <ArrowRight size={13} />
                        )}
                      </div>
                    ))}
                  </div> */}
                </article>
              );
            })}
          </div>

          <div className="how-it-works-page__connected-workflow">
            <div className="how-it-works-page__connected-icon">
              <School size={22} />
            </div>

            <div>
              <span>CONNECTED SCHOOL WORKFLOW</span>

              <h3>Admin organizes. Teachers teach. Students learn.</h3>
            </div>

            
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="how-it-works-page__section how-it-works-page__final-cta">
        <div className="public-container">
          <div className="how-it-works-page__final-card">
            <div className="how-it-works-page__final-content">
              <span className="section-eyebrow">SEE EDULMS IN ACTION</span>

              <h2>Give Your School a More Organized Learning Experience.</h2>

              <p>
                See how EduLMS connects school administration, teaching and
                learning in one structured platform.
              </p>
            </div>

            <div className="how-it-works-page__final-actions">
              <Link
                to="/request-demo"
                className="how-it-works-page__button how-it-works-page__button--primary"
              >
                Request a Demo
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/features"
                className="how-it-works-page__button how-it-works-page__button--secondary"
              >
                Explore Features
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HowItWorks;



