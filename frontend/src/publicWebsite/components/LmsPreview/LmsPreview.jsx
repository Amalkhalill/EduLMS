import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  CalendarDays,
  Bell,
  BarChart3,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import "./LmsPreview.css";
import lms from "../../../assets/lms.png";

function LmsPreview() {
  const modules = [
    {
      icon: Users,
      label: "Users",
    },
    {
      icon: GraduationCap,
      label: "Students",
    },
    {
      icon: BookOpen,
      label: "Subjects",
    },
    {
      icon: ClipboardCheck,
      label: "Assignments",
    },
    {
      icon: CalendarDays,
      label: "Timetable",
    },
    {
      icon: Bell,
      label: "Notifications",
    },
  ];

  return (
    <section className="lms-preview public-section" id="lms-preview">
      <div className="lms-preview__glow lms-preview__glow--one"></div>
      <div className="lms-preview__glow lms-preview__glow--two"></div>

      <div className="public-container">
        {/* Heading */}
        <div className="lms-preview__heading">
          <div className="lms-preview__heading-content">
            <span className="lms-preview__eyebrow">
              EXPLORE THE PLATFORM
            </span>

            <h2>
              A Clear View of Your
              <span> Entire School</span>
            </h2>
          </div>

          <p>
            EduLMS brings essential school operations into one
            structured environment, giving every role access to the
            information and tools they need.
          </p>
        </div>

        {/* Main Preview */}
        <div className="lms-preview__browser">
          {/* Browser Header */}
          <img src={lms} alt="" />
        </div>

        {/* Bottom Message */}
        <div className="lms-preview__bottom-message">
          <div className="lms-preview__message-line"></div>

          <p>
            Designed to keep schools, administrators, teachers and
            students connected through one organized LMS.
          </p>

          <div className="lms-preview__message-line"></div>
        </div>
      </div>
    </section>
  );
}

export default LmsPreview;