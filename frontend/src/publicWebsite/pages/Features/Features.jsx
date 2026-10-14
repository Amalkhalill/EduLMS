
import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  FileCheck2,
  UserPlus,
  CalendarDays,
  Check,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Receipt,
  School,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

import report from "../../../assets/report.png";
import notification from "../../../assets/notification.png";
import announcemnt from "../../../assets/announcemnet.png"
import assignment from "../../../assets/assignment.png"
import classes from "../../../assets/classes.png"
import lms from "../../../assets/lms.png"




import { Link } from "react-router-dom";

import "./Features.css";

function FeaturesPreview() {
  const mainFeatures = [
    {
      number: "01",
      title: "Multi-School Management",
      description:
        "Create organized environments for individual schools while supporting a connected school network. Each school's users, academics and learning activity remain clearly structured.",
      bullets: [
        "Separate school environments",
        "Centralized organizational oversight",
        "Scalable academic structure",
      ],
      icon: School,
      workspaceLabel: "Multi-School Management",
      workspaceType: "school",
      image: lms,
    },

    {
      number: "02",
      title: "User & Role Management",
      description:
        "Give administrators, teachers and students an experience designed around their responsibilities, with access that remains clear and controlled.",
      bullets: [
        "Role-specific workspaces",
        "Structured user management",
        "Clear permissions",
      ],
      icon: Users,
      workspaceLabel: "User & Role Management",
      workspaceType: "users",
      image: notification,
    },

    {
      number: "03",
      title: "Classes & Subjects",
      description:
        "Build the academic structure your school needs and connect classes, subjects, teachers and students without fragmented records.",
      bullets: [
        "Flexible class organization",
        "Subject management",
        "Teacher assignment",
      ],
      icon: BookOpen,
      workspaceLabel: "Classes & Subjects",
      workspaceType: "academic",
      image: classes,
    },

    {
      number: "04",
      title: "Attendance Management",
      description:
        "Keep student attendance organized within the academic environment so schools can maintain clear attendance records alongside their everyday classroom workflows.",
      bullets: [
        "Student attendance tracking",
        "Class-based attendance",
        "Organized attendance records",
      ],
      icon: Clock3,
      workspaceLabel: "Attendance Management",
      workspaceType: "attendance",
      image: notification,
    },

    {
      number: "05",
      title: "Timetable & Scheduling",
      description:
        "Keep classes, subjects and teaching schedules organized through a structured timetable that gives schools a clearer daily academic view.",
      bullets: [
        "Organized class schedules",
        "Teacher timetable visibility",
        "Structured academic planning",
      ],
      icon: CalendarDays,
      workspaceLabel: "Timetable & Scheduling",
      workspaceType: "timetable",
      image: notification,
    },

    {
      number: "06",
      title: "Assignments & Submissions",
      description:
        "Help teachers create learning activities and give students a straightforward place to access, complete and submit their work.",
      bullets: [
        "Assignment workflows",
        "Student submissions",
        "Review-ready activity",
      ],
      icon: ClipboardCheck,
      workspaceLabel: "Assignments & Submissions",
      workspaceType: "assignments",
      image: assignment,
    },

    {
      number: "07",
      title: "Exams & Assessment",
      description:
        "Support structured assessment workflows within the academic environment, helping schools organize examinations and student evaluation.",
      bullets: [
        "Exam management",
        "Structured assessment",
        "Student evaluation workflows",
      ],
      icon: GraduationCap,
      workspaceLabel: "Exams & Assessment",
      workspaceType: "exams",
      image: notification,
    },

    {
      number: "08",
      title: "Fees Management",
      description:
        "Keep school fee information organized within the platform so administrators can manage student fee records through a centralized environment.",
      bullets: [
        "Student fee records",
        "Fee management",
        "Centralized financial information",
      ],
      icon: Receipt,
      workspaceLabel: "Fees Management",
      workspaceType: "fees",
      image: notification,
    },

    {
      number: "09",
      title: "Announcements & Communication",
      description:
        "Keep teachers, students and school administrators connected through a centralized environment for important school announcements and updates.",
      bullets: [
        "School announcements",
        "Important updates",
        "Centralized communication",
      ],
      icon: Megaphone,
      workspaceLabel: "Announcements & Communication",
      workspaceType: "communication",
      image: announcemnt,
    },

    {
      number: "10",
      title: "Dashboards & Reports",
      description:
        "Bring everyday school activity into focused dashboards and reports so administrators can understand what is happening across their environment.",
      bullets: [
        "Role-aware dashboards",
        "School activity overview",
        "Reports and insights",
      ],
      icon: BarChart3,
      workspaceLabel: "Dashboards & Reports",
      workspaceType: "reports",
      image: report,
    },
  ];

  const supportingFeatures = [
    {
      icon: UserPlus,
      title: "Admission Management",
      description:
        "Organize student admissions and keep new learner records structured from enrollment onward.",
    },

    {
      icon: GraduationCap,
      title: "Teacher & Student Management",
      description:
        "Give teachers and students focused experiences designed around their roles.",
    },

    {
      icon: FileCheck2,
      title: "Certificates & Documents",
      description:
        "Keep important student certificates and academic documents organized within the school environment.",
    },

    {
      icon: Building2,
      title: "Multi-Campus Management",
      description:
        "Support schools operating across multiple campuses with a more organized structure for each location.",
    },

    {
      icon: ShieldCheck,
      title: "Role-Based Access",
      description:
        "Control what each user can see and manage across the platform.",
    },

    {
      icon: Settings,
      title: "School Settings",
      description:
        "Keep school-specific configuration and platform preferences organized.",
    },

    {
      icon: Bell,
      title: "Notifications",
      description:
        "Keep important updates visible and users informed across the platform.",
    },

    {
      icon: LayoutDashboard,
      title: "Platform Administration",
      description:
        "Give Super Admins centralized control over the multi-tenant LMS environment.",
    },
  ];

  return (
    <main className="features-page">
      {/* =====================================================
          HERO
      ===================================================== */}
      <section className="features-hero">
        <div className="features-hero__glow features-hero__glow--one"></div>

        <div className="features-hero__glow features-hero__glow--two"></div>

        <div className="features-hero__grid"></div>

        <div className="public-container">
          <div className="features-hero__content">
            <span className="features-eyebrow">
              <span className="features-eyebrow__dot"></span>
              EXPLORE THE PLATFORM
            </span>

            <h1>
              Everything Your School Needs
              <span> in One Learning Platform</span>
            </h1>

            <p>
              Explore the tools that bring schools, users, academics,
              learning activities and everyday school operations together.
            </p>

            <div className="features-hero__actions">
              <Link
                to="/request-demo"
                className="features-button features-button--primary"
              >
                Request a Demo
                <ArrowRight size={17} strokeWidth={2} />
              </Link>

              <Link
                to="/how-it-works"
                className="features-button features-button--ghost"
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          MAIN FEATURES
      ===================================================== */}
      <section className="features-main">
        <div className="public-container">
          <div className="features-list">
            {mainFeatures.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article
                  className={`feature-showcase ${
                    index % 2 !== 0 ? "feature-showcase--reverse" : ""
                  }`}
                  key={feature.number}
                >
                  <div className="feature-showcase__content">
                    <div className="feature-showcase__icon">
                      <Icon size={22} strokeWidth={1.8} />
                    </div>

                    <h2>{feature.title}</h2>

                    <p className="feature-showcase__description">
                      {feature.description}
                    </p>

                    <ul className="feature-showcase__bullets">
                      {feature.bullets.map((bullet) => (
                        <li key={bullet}>
                          <span>
                            <Check size={13} strokeWidth={2.6} />
                          </span>

                          <strong>{bullet}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="feature-workspace">
  <img
    src={feature.image}
    alt={feature.title}
    className="feature-workspace__image"
  />
</div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          MORE TOOLS
      ===================================================== */}
      <section className="features-tools">
        <div className="public-container">
          <div className="features-tools__heading">
            <div>
              <span className="features-section-eyebrow">
                MORE TOOLS
              </span>

              <h2>
                More tools for a connected
                <span> academic environment</span>
              </h2>
              <p>
              EduLMS brings the essential pieces of school management,
              administration and learning into one organized experience.
            </p>
            </div>

            
          </div>

          <div className="features-tools__grid">
            {supportingFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  className="support-feature"
                  key={feature.title}
                >
                  <div className="support-feature__icon">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>

                  <span className="support-feature__arrow">
                    <ArrowRight size={15} />
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          FINAL CTA
      ===================================================== */}
      <section className="features-final">
        <div className="features-final__glow"></div>

        <div className="public-container">
          <div className="features-final__inner">
            <span className="features-section-eyebrow features-section-eyebrow--light">
              SEE EDULMS IN ACTION
            </span>

            <h2>
              Explore EduLMS
              <span> With a Demo</span>
            </h2>

            <p>
              See how the platform can support the structure, roles,
              academic workflows and everyday operations of your school.
            </p>

            <Link
              to="/request-demo"
              className="features-button features-button--primary"
            >
              Request a Demo
              <ArrowRight size={17} strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default FeaturesPreview;

// import {
//   ArrowRight,
//   Bell,
//   BookOpen,
//   Check,
//   ClipboardCheck,
//   GraduationCap,
//   LayoutDashboard,
//   School,
//   ShieldCheck,
//   Users,
// } from "lucide-react";

// import { Link } from "react-router-dom";

// import "./Features.css";

// function FeaturesPreview() {
//   const mainFeatures = [
//     {
//       number: "01",
//       title: "Multi-School Management",
//       description:
//         "Create organized environments for individual schools while supporting a connected school network. Each school's users, academics and learning activity remain clearly structured.",
//       bullets: [
//         "Separate school environments",
//         "Centralized organizational oversight",
//         "Scalable academic structure",
//       ],
//       icon: School,
//       workspaceLabel: "Multi-School Management",
//       workspaceType: "school",
//     },
//     {
//       number: "02",
//       title: "User & Role Management",
//       description:
//         "Give administrators, teachers and students an experience designed around their responsibilities, with access that remains clear and controlled.",
//       bullets: [
//         "Role-specific workspaces",
//         "Structured user management",
//         "Clear permissions",
//       ],
//       icon: Users,
//       workspaceLabel: "User & Role Management",
//       workspaceType: "users",
//     },
//     {
//       number: "03",
//       title: "Classes & Subjects",
//       description:
//         "Build the academic structure your school needs and connect classes, subjects, teachers and students without fragmented records.",
//       bullets: [
//         "Flexible class organization",
//         "Subject assignment",
//         "Connected academic records",
//       ],
//       icon: BookOpen,
//       workspaceLabel: "Classes & Subjects",
//       workspaceType: "academic",
//     },
//     {
//       number: "04",
//       title: "Assignments & Submissions",
//       description:
//         "Help teachers create learning activities and give students a straightforward place to access, complete and submit their work.",
//       bullets: [
//         "Assignment workflows",
//         "Student submissions",
//         "Review-ready activity",
//       ],
//       icon: ClipboardCheck,
//       workspaceLabel: "Assignments & Submissions",
//       workspaceType: "assignments",
//     },
//     {
//       number: "05",
//       title: "Notifications & Dashboards",
//       description:
//         "Keep essential work visible with focused dashboards, recent activity and timely updates for every school role.",
//       bullets: [
//         "Role-aware dashboards",
//         "Recent activity",
//         "Clear notifications",
//       ],
//       icon: Bell,
//       workspaceLabel: "Notifications & Dashboards",
//       workspaceType: "dashboard",
//     },
//   ];

//   const supportingFeatures = [
//     {
//       icon: GraduationCap,
//       title: "Teacher & Student Management",
//       description:
//         "Give every user a focused experience designed around their role.",
//     },
//     {
//       icon: ClipboardCheck,
//       title: "Assignments & Assessment",
//       description:
//         "Create, distribute, submit and review learning activities.",
//     },
//     {
//       icon: ShieldCheck,
//       title: "Role-Based Access",
//       description:
//         "Control what each user can see and manage across the platform.",
//     },
//     {
//       icon: LayoutDashboard,
//       title: "Dashboards",
//       description:
//         "Turn everyday school activity into clear, actionable overviews.",
//     },
//     {
//       icon: Bell,
//       title: "Notifications & Communication",
//       description:
//         "Keep important updates visible and learning workflows moving.",
//     },
//   ];

//   return (
//     <main className="features-page">
//       {/* =====================================================
//           HERO
//       ===================================================== */}
//       <section className="features-hero">
//         <div className="features-hero__glow features-hero__glow--one"></div>
//         <div className="features-hero__glow features-hero__glow--two"></div>
//         <div className="features-hero__grid"></div>

//         <div className="public-container">
//           <div className="features-hero__content">
//             <span className="features-eyebrow">
//               <span className="features-eyebrow__dot"></span>
//               EXPLORE THE PLATFORM
//             </span>

//             <h1>
//               Everything Your School Needs
//               <span> in One Learning Platform</span>
//             </h1>

//             <p>
//               Explore the tools that bring users, academics and learning
//               activities together.
//             </p>

//             <div className="features-hero__actions">
//               <Link
//                 to="/request-demo"
//                 className="features-button features-button--primary"
//               >
//                 Request a Demo
//                 <ArrowRight size={17} strokeWidth={2} />
//               </Link>

//               <Link
//                 to="/how-it-works"
//                 className="features-button features-button--ghost"
//               >
//                 How It Works
//               </Link>
//             </div>
//           </div>

         
//         </div>
//       </section>

//       {/* =====================================================
//           MAIN FEATURES
//       ===================================================== */}
//       <section className="features-main">
//         <div className="public-container">
//           {/* <div className="features-section-heading">
//             <span className="features-section-eyebrow">
//               CONNECTED BY DESIGN
//             </span>

//             <h2>One System. Every Essential School Workflow.</h2>

//             <p>
//               From organization-level control to everyday learning, EduLMS
//               creates a clear digital environment for your school.
//             </p>
//           </div> */}

//           <div className="features-list">
//             {mainFeatures.map((feature, index) => {
//               const Icon = feature.icon;

//               return (
//                 <article
//                   className={`feature-showcase ${
//                     index % 2 !== 0 ? "feature-showcase--reverse" : ""
//                   }`}
//                   key={feature.number}
//                 >
//                   <div className="feature-showcase__content">
//                     {/* <div className="feature-showcase__number">
//                       {feature.number}
//                     </div> */}

//                     <div className="feature-showcase__icon">
//                       <Icon size={22} strokeWidth={1.8} />
//                     </div>

//                     <h2>{feature.title}</h2>

//                     <p className="feature-showcase__description">
//                       {feature.description}
//                     </p>

//                     <ul className="feature-showcase__bullets">
//                       {feature.bullets.map((bullet) => (
//                         <li key={bullet}>
//                           <span>
//                             <Check size={13} strokeWidth={2.6} />
//                           </span>

//                           <strong>{bullet}</strong>
//                         </li>
//                       ))}
//                     </ul>
//                   </div>

//                   <div className="feature-workspace">
//                     <div className="feature-workspace__glow"></div>

//                     <div className="feature-workspace__window">
//                       <div className="feature-workspace__topbar">
//                         <div className="feature-workspace__brand">
//                           <span>SA</span>
//                           <strong>EduLMS workspace</strong>
//                         </div>

//                         <div className="feature-workspace__dots">
//                           <i></i>
//                           <i></i>
//                           <i></i>
//                         </div>
//                       </div>

//                       <div className="feature-workspace__body">
//                         <div className="feature-workspace__sidebar">
//                           <span className="active"></span>
//                           <span></span>
//                           <span></span>
//                           <span></span>
//                           <span></span>
//                         </div>

//                         <div className="feature-workspace__dashboard">
//                           <div className="feature-workspace__dashboard-head">
//                             <div>
//                               <small>EDULMS</small>
//                               <h3>{feature.workspaceLabel}</h3>
//                             </div>

//                             <div className="workspace-avatar">SA</div>
//                           </div>

//                           {feature.workspaceType === "school" && (
//                             <div className="workspace-school">
//                               <div className="workspace-school__main">
//                                 <div className="workspace-mini-icon">
//                                   <School size={18} />
//                                 </div>

//                                 <div>
//                                   <strong>School Network</strong>
//                                   <span>Organized environments</span>
//                                 </div>
//                               </div>

//                               <div className="workspace-school__rows">
//                                 <div>
//                                   <span>School A</span>
//                                   <b>Active</b>
//                                 </div>

//                                 <div>
//                                   <span>School B</span>
//                                   <b>Active</b>
//                                 </div>

//                                 <div>
//                                   <span>School C</span>
//                                   <b>Active</b>
//                                 </div>
//                               </div>
//                             </div>
//                           )}

//                           {feature.workspaceType === "users" && (
//                             <div className="workspace-role-grid">
//                               <div>
//                                 <span className="role-icon role-icon--admin">
//                                   SA
//                                 </span>
//                                 <strong>Admin</strong>
//                                 <small>Manage</small>
//                               </div>

//                               <div>
//                                 <span className="role-icon role-icon--teacher">
//                                   T
//                                 </span>
//                                 <strong>Teacher</strong>
//                                 <small>Teach</small>
//                               </div>

//                               <div>
//                                 <span className="role-icon role-icon--student">
//                                   S
//                                 </span>
//                                 <strong>Student</strong>
//                                 <small>Learn</small>
//                               </div>
//                             </div>
//                           )}

//                           {feature.workspaceType === "academic" && (
//                             <div className="workspace-academic">
//                               <div className="workspace-academic__stats">
//                                 <div>
//                                   <strong>08</strong>
//                                   <span>Classes</span>
//                                 </div>

//                                 <div>
//                                   <strong>24</strong>
//                                   <span>Subjects</span>
//                                 </div>

//                                 <div>
//                                   <strong>32</strong>
//                                   <span>Teachers</span>
//                                 </div>
//                               </div>

//                               <div className="workspace-academic__list">
//                                 <div>
//                                   <BookOpen size={14} />
//                                   <span>Mathematics</span>
//                                   <small>Class 8</small>
//                                 </div>

//                                 <div>
//                                   <BookOpen size={14} />
//                                   <span>Science</span>
//                                   <small>Class 7</small>
//                                 </div>
//                               </div>
//                             </div>
//                           )}

//                           {feature.workspaceType === "assignments" && (
//                             <div className="workspace-assignment">
//                               <div className="workspace-assignment__card">
//                                 <div className="assignment-icon">
//                                   <ClipboardCheck size={18} />
//                                 </div>

//                                 <div>
//                                   <strong>Weekly Assignment</strong>
//                                   <span>Mathematics · Class 8</span>
//                                 </div>

//                                 <small>Published</small>
//                               </div>

//                               <div className="workspace-progress">
//                                 <div>
//                                   <span>Submissions</span>
//                                   <strong>24 / 30</strong>
//                                 </div>

//                                 <div className="progress-track">
//                                   <span></span>
//                                 </div>
//                               </div>
//                             </div>
//                           )}

//                           {feature.workspaceType === "dashboard" && (
//                             <div className="workspace-dashboard">
//                               <div className="workspace-dashboard__cards">
//                                 <div>
//                                   <small>Students</small>
//                                   <strong>248</strong>
//                                 </div>

//                                 <div>
//                                   <small>Assignments</small>
//                                   <strong>36</strong>
//                                 </div>

//                                 <div>
//                                   <small>Updates</small>
//                                   <strong>12</strong>
//                                 </div>
//                               </div>

//                               <div className="workspace-notification">
//                                 <div className="notification-icon">
//                                   <Bell size={15} />
//                                 </div>

//                                 <div>
//                                   <strong>New announcement</strong>
//                                   <span>Class 8 · 5 min ago</span>
//                                 </div>
//                               </div>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </article>
//               );
//             })}
//           </div>
//         </div>
//       </section>

//       {/* =====================================================
//           MORE TOOLS
//       ===================================================== */}
//       <section className="features-tools">
//         <div className="public-container">
//           <div className="features-tools__heading">
//             <div>
//               <span className="features-section-eyebrow">
//                 MORE TOOLS
//               </span>

//               <h2>
//                 More tools for a connected
//                 <span> academic environment</span>
//               </h2>
//             </div>

//             <p>
//               EduLMS brings the essential pieces of school management and
//               learning into one organized experience.
//             </p>
//           </div>

//           <div className="features-tools__grid">
//             {supportingFeatures.map((feature) => {
//               const Icon = feature.icon;

//               return (
//                 <article className="support-feature" key={feature.title}>
//                   <div className="support-feature__icon">
//                     <Icon size={20} strokeWidth={1.8} />
//                   </div>

//                   <h3>{feature.title}</h3>

//                   <p>{feature.description}</p>

//                   <span className="support-feature__arrow">
//                     <ArrowRight size={15} />
//                   </span>
//                 </article>
//               );
//             })}
//           </div>
//         </div>
//       </section>

//       {/* =====================================================
//           FINAL CTA
//       ===================================================== */}
//       <section className="features-final">
//         <div className="features-final__glow"></div>

//         <div className="public-container">
//           <div className="features-final__inner">
//             <span className="features-section-eyebrow features-section-eyebrow--light">
//               SEE EDULMS IN ACTION
//             </span>

//             <h2>
//               Explore EduLMS
//               <span> With a Demo</span>
//             </h2>

//             <p>
//               See how the platform can support the structure, roles and
//               learning workflows of your school.
//             </p>

//             <Link
//               to="/request-demo"
//               className="features-button features-button--primary"
//             >
//               Request a Demo
//               <ArrowRight size={17} strokeWidth={2} />
//             </Link>
//           </div>
//         </div>
//       </section>
//     </main>
//   );
// }

// export default FeaturesPreview;

