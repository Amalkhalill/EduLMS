
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Layers3,
  LockKeyhole,
  School,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import lms from "../../../assets/lms.png"
// import about from "../../../assts/about1.png"
import about1 from "../../../assets/about1.png"

import { Link } from "react-router-dom";
import styles from "./About.module.css";

function About() {
  return (
    <main className={styles["about-page"]}>
      {/* =========================================================
          HERO
      ========================================================= */}
      <section className={styles["about-page__hero"]}>
        <div
          className={`${styles["about-page__container"]} ${styles["about-page__hero-grid"]}`}
        >
          <div className={styles["about-page__hero-content"]}>
            <span className={styles["about-page__eyebrow"]}>
              ABOUT EDULMS
            </span>

            <h1>
              Built to make school management more organized and connected.
            </h1>

            <p>
              EduLMS is a modern multi-tenant learning management platform
              designed to bring school administration, teaching and student
              learning together in one structured environment.
            </p>

            <div className={styles["about-page__hero-points"]}>
              <div>
                <CheckCircle2 size={15} />
                <span>Built for modern schools</span>
              </div>

              <div>
                <CheckCircle2 size={15} />
                <span>Connected school environment</span>
              </div>

              <div>
                <CheckCircle2 size={15} />
                <span>Designed around school roles</span>
              </div>
            </div>
          </div>

          <div className={styles["about-page__hero-image"]}>
            <img
              src={about1}
              alt="Teacher helping students learn with technology"
            />
          </div>



        </div>
      </section>


      {/* =========================================================
          OUR STORY
      ========================================================= */}
      <section className={styles["about-page__intro"]}>
        <div className={styles["about-page__container"]}>
          <div className={styles["section-heading"]}>
            <span>OUR STORY</span>

            <h2>Why EduLMS exists.</h2>

            <p>
              Schools manage people, academics, communication and everyday
              activities across many different responsibilities. EduLMS is
              built around the idea that these parts of the school experience
              should feel more organized and connected.
            </p>
          </div>

          <div className={styles["intro-flow"]}>
            <div className={styles["intro-flow__item"]}>
              <div className={styles["intro-flow__icon"]}>
                <School size={19} />
              </div>

              <strong>School</strong>
              <span>One structured school environment</span>
            </div>

            <div className={styles["intro-flow__line"]}></div>

            <div className={styles["intro-flow__item"]}>
              <div className={styles["intro-flow__icon"]}>
                <Users size={19} />
              </div>

              <strong>People</strong>
              <span>Administrators, teachers and students</span>
            </div>

            <div className={styles["intro-flow__line"]}></div>

            <div className={styles["intro-flow__item"]}>
              <div className={styles["intro-flow__icon"]}>
                <Layers3 size={19} />
              </div>

              <strong>Academics</strong>
              <span>Classes, subjects and academic activities</span>
            </div>

            <div className={styles["intro-flow__line"]}></div>

            <div className={styles["intro-flow__item"]}>
              <div className={styles["intro-flow__icon"]}>
                <Sparkles size={19} />
              </div>

              <strong>Experience</strong>
              <span>A clearer and more connected workflow</span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          WHO EDULMS IS FOR
      ========================================================= */}
      <section className={styles["about-page__why"]}>
        <div className={styles["about-page__container"]}>
          <div className={styles["section-heading"]}>
            <span>WHO EDULMS IS FOR</span>

            <h2>Designed around the people in a school.</h2>

            <p>
              Each role has different responsibilities, so EduLMS provides a
              focused experience while keeping the school environment
              connected.
            </p>
          </div>

          <div className={styles["why-grid"]}>
            <article className={styles["why-card"]}>
              {/* <span className={styles["why-card__number"]}>01</span> */}

              <div className={styles["why-card__icon"]}>
                <ShieldCheck size={20} />
              </div>

              <h3>Super Admin</h3>

              <p>
                Oversees the EduLMS platform and manages the broader
                multi-school environment.
              </p>
            </article>

            <article className={styles["why-card"]}>
              

              <div className={styles["why-card__icon"]}>
                <School size={20} />
              </div>

              <h3>School Admin</h3>

              <p>
                Organizes the school's users, academic structure and daily
                school management activities.
              </p>
            </article>

            <article className={styles["why-card"]}>
              {/* <span className={styles["why-card__number"]}>03</span> */}

              <div className={styles["why-card__icon"]}>
                <Users size={20} />
              </div>

              <h3>Teacher</h3>

              <p>
                Works with assigned classes and academic activities while
                supporting student learning.
              </p>
            </article>

            <article className={styles["why-card"]}>
              {/* <span className={styles["why-card__number"]}>04</span> */}

              <div className={styles["why-card__icon"]}>
                <Layers3 size={20} />
              </div>

              <h3>Student</h3>

              <p>
                Accesses the learning environment, academic work, submissions
                and available results.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* =========================================================
          MULTI-SCHOOL VISION
      ========================================================= */}
      <section className={styles["about-page__tenant"]}>
        <div
          className={`${styles["about-page__container"]} ${styles["tenant-layout"]}`}
        >
          <div className={styles["tenant-copy"]}>
            <span className={styles["section-label"]}>
              MULTI-TENANT PLATFORM
            </span>

            <h2>One platform. Multiple schools.</h2>

            <p>
              EduLMS is built with a multi-tenant architecture so different
              schools can operate within the same platform while maintaining
              their own organized school environment.
            </p>

            <div className={styles["tenant-points"]}>
              <div>
                <CheckCircle2 size={16} />
                <span>Separate school-level environments</span>
              </div>

              <div>
                <CheckCircle2 size={16} />
                <span>School-specific users and academic structure</span>
              </div>

              <div>
                <CheckCircle2 size={16} />
                <span>Centralized platform-level management</span>
              </div>
            </div>
          </div>

          <div className={styles["tenant-visual"]}>
            <img src={lms} alt="" />
          </div>
        </div>
      </section>

      {/* =========================================================
          PRINCIPLES
      ========================================================= */}
      <section className={styles["about-page__principles"]}>
        <div className={styles["about-page__container"]}>
          <div className={styles["section-heading"]}>
            <span>OUR PRINCIPLES</span>

            <h2>What guides the EduLMS experience.</h2>

            <p>
              We focus on creating a school platform that feels structured,
              understandable and useful for the people who rely on it every
              day.
            </p>
          </div>

          <div className={styles["principles-grid"]}>
            <article className={styles["principle"]}>
              <span>01</span>

              <h3>Organization</h3>

              <p>
                School information should be structured clearly so people can
                find and manage what they need.
              </p>
            </article>

            <article className={styles["principle"]}>
              <span>02</span>

              <h3>Responsible Access</h3>

              <p>
                The right people should have access to information relevant to
                their role and responsibilities.
              </p>
            </article>

            <article className={styles["principle"]}>
              <span>03</span>

              <h3>Connected Learning</h3>

              <p>
                Academic activities should work together instead of being
                scattered across disconnected systems.
              </p>
            </article>

            <article className={styles["principle"]}>
              <span>04</span>

              <h3>Simplicity</h3>

              <p>
                School technology should make everyday work clearer rather
                than adding unnecessary complexity.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* =========================================================
          TESTIMONIALS
      ========================================================= */}
      <section className={styles["about-page__testimonials"]}>
        <div className={styles["about-page__container"]}>
          <div className={styles["section-heading"]}>
            <span>WHAT OUR USERS SAY</span>

            <h2>Built around the people who use EduLMS.</h2>

            <p>
              As schools and users work with EduLMS, their experience can help
              shape how the platform continues to improve.
            </p>
          </div>

          <div className={styles["testimonials-grid"]}>
            <article className={styles["testimonial-card"]}>
              <div className={styles["testimonial-card__quote"]}>“</div>

              <p>
                EduLMS gives us a more organized way to manage our school
                environment and keep important academic activities together.
              </p>

              <div className={styles["testimonial-card__author"]}>
                <div className={styles["testimonial-card__avatar"]}>SA</div>

                <div>
                  <strong>School Administrator</strong>
                  <span>School Management</span>
                </div>
              </div>
            </article>

            <article className={styles["testimonial-card"]}>
              <div className={styles["testimonial-card__quote"]}>“</div>

              <p>
                Having academic work and student activities in one place makes
                the teaching workflow easier to follow.
              </p>

              <div className={styles["testimonial-card__author"]}>
                <div className={styles["testimonial-card__avatar"]}>T</div>

                <div>
                  <strong>Teacher</strong>
                  <span>Academic Management</span>
                </div>
              </div>
            </article>

            <article className={styles["testimonial-card"]}>
              <div className={styles["testimonial-card__quote"]}>“</div>

              <p>
                A focused learning space makes it easier to find classes,
                academic work and the activities that matter to me.
              </p>

              <div className={styles["testimonial-card__author"]}>
                <div className={styles["testimonial-card__avatar"]}>S</div>

                <div>
                  <strong>Student</strong>
                  <span>Learning Experience</span>
                </div>
              </div>
            </article>
          </div>

          {/* <div className={styles["testimonials-note"]}>
            <ShieldCheck size={16} />
            <span>
              Replace these sample testimonials with verified school, teacher
              and student feedback once real users are available.
            </span>
          </div> */}
        </div>
      </section>

      {/* =========================================================
          VISION
      ========================================================= */}
      <section className={styles["about-page__roadmap"]}>
        <div className={styles["about-page__container"]}>
          <div className={styles["section-heading"]}>
            <span>OUR VISION</span>

            <h2>Building a more complete digital school experience.</h2>

            <p>
              EduLMS is being developed with a long-term vision of bringing
              more school operations and academic experiences into one
              connected platform.
            </p>
          </div>

          <div className={styles["roadmap-grid"]}>
            <div className={styles["roadmap-item"]}>
              <CheckCircle2 size={16} />
              <span>Attendance</span>
              <small>Platform feature</small>
            </div>

            <div className={styles["roadmap-item"]}>
              <CheckCircle2 size={16} />
              <span>Examinations</span>
              <small>Academic feature</small>
            </div>

            <div className={styles["roadmap-item"]}>
              <CheckCircle2 size={16} />
              <span>Grading & Report Cards</span>
              <small>Academic feature</small>
            </div>

            <div className={styles["roadmap-item"]}>
              <CheckCircle2 size={16} />
              <span>Fee Management</span>
              <small>School management</small>
            </div>

            <div className={styles["roadmap-item"]}>
              <Sparkles size={16} />
              <span>Parent Portal</span>
              <small>Future direction</small>
            </div>

            <div className={styles["roadmap-item"]}>
              <Sparkles size={16} />
              <span>Timetable</span>
              <small>Future direction</small>
            </div>

            <div className={styles["roadmap-item"]}>
              <Sparkles size={16} />
              <span>Live Classes</span>
              <small>Future direction</small>
            </div>

            <div className={styles["roadmap-item"]}>
              <Sparkles size={16} />
              <span>More School Tools</span>
              <small>Future direction</small>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          CTA
      ========================================================= */}
      <section className={styles["about-page__cta"]}>
        <div className={styles["about-page__cta-pattern"]}></div>

        <div className={styles["about-page__container"]}>
          <div className={styles["cta-box"]}>
            <div>
              <span className={styles["section-label--light"]}>
                EXPLORE EDULMS
              </span>

              <h2>
                Discover a more organized school experience.
              </h2>

              <p>
                Explore EduLMS features and see how the platform brings school
                administration, teaching and learning together.
              </p>
            </div>

            <div className={styles["cta-actions"]}>
              <Link
                to="/features"
                className={`${styles["about-page__btn"]} ${styles["about-page__btn--primary"]}`}
              >
                Explore Features
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/how-it-works"
                className={`${styles["about-page__btn"]} ${styles["about-page__btn--dark-secondary"]}`}
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;
