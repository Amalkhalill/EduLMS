
import { useState } from "react";
import {
  Plus,
  Minus,
  HelpCircle,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./FAQ.css";

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);


const faqs = [
  {
    question: "How much does EduLMS cost?",
    answer:
      "EduLMS pricing depends on your school's size, requirements and setup. Request a demo to discuss your needs and find the most suitable option for your school.",
  },

  {
    question: "Can EduLMS manage multiple schools under one platform?",
    answer:
      "Yes. EduLMS supports multi-school organizations by allowing each school to maintain its own users, classes, subjects and academic environment while being managed through a centralized platform.",
  },

  {
    question: "Can we manage teachers, students, classes and subjects in one place?",
    answer:
      "Yes. EduLMS brings core school management into one platform, including users, roles, classes, subjects, teachers, students and related academic activities.",
  },

  {
    question: "Can EduLMS manage assignments and student submissions?",
    answer:
      "Yes. Teachers can create and manage assignments, while students can access assigned work and submit their responses through the platform. Teachers can then review and manage submissions.",
  },

  {
    question: "Can we manage student attendance through EduLMS?",
    answer:
      "Yes. EduLMS is designed to support attendance management as part of the school's academic workflow, helping schools keep attendance information organized and accessible.",
  },

  {
    question: "Can different users have different roles and access permissions?",
    answer:
      "Yes. EduLMS uses role-based access to help ensure that administrators, teachers and students can access the features and information relevant to their responsibilities.",
  },

  {
    question: "Is our school's data secure?",
    answer:
      "EduLMS uses authentication, role-based access and permission controls to help protect school data and ensure users can access only the information relevant to their role.",
  },

  {
    question: "Can EduLMS fit our school's existing workflow?",
    answer:
      "EduLMS provides a structured environment for managing school operations and academic activities. During a demo, we can discuss your specific workflow and requirements to show how the platform can fit your school's setup.",
  },

  {
    question: "Do we need technical staff to use EduLMS?",
    answer:
      "No. EduLMS is designed for school administrators, teachers and students to use in their everyday work without requiring specialized technical knowledge.",
  },

  {
    question: "What happens after I request a demo?",
    answer:
      "Your request is reviewed by the EduLMS team. We can then discuss your school's requirements, answer your questions and arrange a suitable time to demonstrate the platform.",
  },

  {
    question: "Can we see the platform before making a decision?",
    answer:
      "Yes. You can request a demo to explore the platform, understand its capabilities and see whether EduLMS is a good fit for your school's needs before making a decision.",
  },

  {
    question: "How long does it take to get started?",
    answer:
      "Getting started depends on your school's size, requirements and configuration. During the demo, we can explain the onboarding process and expected setup timeline for your specific needs.",
  },
];



  const toggleFAQ = (index) => {
    setOpenIndex((current) =>
      current === index ? null : index
    );
  };

  return (
    <main className="faq-page">
      {/* =====================================================
          HERO
      ===================================================== */}
      <section className="faq-hero">
        <div className="faq-hero__glow faq-hero__glow--one"></div>
        <div className="faq-hero__glow faq-hero__glow--two"></div>
        <div className="faq-hero__grid"></div>

        <div className="public-container">
          <div className="faq-page__header">
            {/* <div className="faq-page__header-icon">
              <HelpCircle size={22} strokeWidth={1.8} />
            </div> */}

            <span className="faq-page__eyebrow">
              FREQUENTLY ASKED QUESTIONS
            </span>

            <h1>
              Questions?
              <span> We've Got Answers.</span>
            </h1>

            <p>
              Find answers to common questions about EduLMS, its users,
              school management capabilities and the demo process.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          FAQ CONTENT
      ===================================================== */}
      <section className="faq-content">
        <div className="public-container">
          <div className="faq-page__layout">
            {/* Sidebar */}
            <aside className="faq-page__side">
              <div className="faq-page__side-card">
                <div className="faq-page__side-icon">
                  <HelpCircle size={19} strokeWidth={1.8} />
                </div>

                <span className="faq-page__side-label">
                  NEED MORE INFORMATION?
                </span>

                <h2>
                  Let's talk about
                  <span> your school.</span>
                </h2>

                <p>
                  If you cannot find the answer you're looking for,
                  contact us or request a personalized demo.
                </p>

                <div className="faq-page__side-actions">
                  <Link
                    to="/contact"
                    className="faq-page__side-button"
                  >
                    Contact Support
                    <ArrowRight size={16} strokeWidth={2} />
                  </Link>

                  {/* <Link
                    to="/contact"
                    className="faq-page__side-link"
                  >
                    Contact Support
                    <ArrowRight size={14} strokeWidth={1.8} />
                  </Link> */}
                </div>
              </div>
            </aside>

            {/* FAQ List */}
            <div className="faq-page__main">
              <div className="faq-page__list-header">
                <span>COMMON QUESTIONS</span>

                <p>
                  Everything you need to know before exploring EduLMS.
                </p>
              </div>

              <div className="faq-page__list">
                {faqs.map((faq, index) => {
                  const isOpen = openIndex === index;

                  return (
                    <article
                      className={`faq-item ${
                        isOpen ? "faq-item--open" : ""
                      }`}
                      key={faq.question}
                    >
                      <button
                        type="button"
                        className="faq-item__question"
                        onClick={() => toggleFAQ(index)}
                        aria-expanded={isOpen}
                        aria-controls={`faq-answer-${index}`}
                      >
                        <span className="faq-item__question-content">
                          <small>
                            {String(index + 1).padStart(2, "0")}
                          </small>

                          <strong>{faq.question}</strong>
                        </span>

                        <span className="faq-item__toggle">
                          {isOpen ? (
                            <Minus size={17} strokeWidth={2} />
                          ) : (
                            <Plus size={17} strokeWidth={2} />
                          )}
                        </span>
                      </button>

                      <div
                        id={`faq-answer-${index}`}
                        className={`faq-item__answer ${
                          isOpen
                            ? "faq-item__answer--open"
                            : ""
                        }`}
                      >
                        <div className="faq-item__answer-inner">
                          <p>{faq.answer}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* =====================================================
              BOTTOM CTA
          ===================================================== */}
          <div className="faq-page__bottom">
            <div className="faq-page__bottom-content">
              <span>STILL HAVE QUESTIONS?</span>

              <h3>
                Tell us what you need to know.
              </h3>

              <p>
                Our team can help you understand how EduLMS can fit
                your school's workflow.
              </p>
            </div>

            <Link
              to="/contact"
              className="faq-page__bottom-button"
            >
              Contact Us
              <ArrowRight size={17} strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default FAQ;

