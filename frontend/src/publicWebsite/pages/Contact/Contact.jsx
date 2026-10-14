
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";

import { validateContactForm } from "./ContactValidator";
import { createContactMessage } from "../../../api/ContactApi";
import "./Contact.css";

const initialFormData = {
  fullName: "",
  email: "",
  phone: "",
  schoolName: "",
  subject: "",
  message: "",
};

const fieldOrder = [
  "fullName",
  "email",
  "phone",
  "schoolName",
  "subject",
  "message",
];

function Contact() {
  const [formData, setFormData] = useState({ ...initialFormData });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const formCardRef = useRef(null);
  const errorRef = useRef(null);

  useEffect(() => {
    if (submitted && formCardRef.current) {
      formCardRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [submitted]);

  // Scroll to and focus the first invalid field.
  const focusFirstInvalidField = (errors) => {
    const firstInvalidField = fieldOrder.find(
      (fieldName) => errors[fieldName]
    );

    if (!firstInvalidField) return;

    requestAnimationFrame(() => {
      const field = document.getElementById(firstInvalidField);

      if (!field) return;

      field.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      field.focus({ preventScroll: true });
    });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    const updatedFormData = {
      ...formData,
      [name]: value,
    };

    setFormData(updatedFormData);

    if (error) {
      setError("");
    }

    // Update validation errors as the user corrects fields.
    if (Object.keys(validationErrors).length > 0) {
      const errors = validateContactForm(updatedFormData) || {};
      setValidationErrors(errors);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    const errors = validateContactForm(formData) || {};

    setValidationErrors(errors);
    setError("");

    // Stop submission if validation errors exist.
    if (Object.keys(errors).length > 0) {
      focusFirstInvalidField(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      await createContactMessage(formData);

      setValidationErrors({});
      setSubmitted(true);
    } catch (err) {
      console.error("Contact message submission error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to send your message. Please try again."
      );

      requestAnimationFrame(() => {
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendAnotherMessage = () => {
    setFormData({ ...initialFormData });
    setValidationErrors({});
    setError("");
    setIsSubmitting(false);
    setSubmitted(false);
  };

  return (
    <main className="contact-page">
      {/* HERO */}
      <section className="contact-page__hero">
        <div className="contact-page__hero-glow contact-page__hero-glow--one" />
        <div className="contact-page__hero-glow contact-page__hero-glow--two" />

        <div className="public-container">
          <div className="contact-page__hero-content">
            <span className="contact-page__eyebrow">
              <span />
              Get In Touch
            </span>

            <h1>
              Let's Talk About
              <span>Your School.</span>
            </h1>

            <p>
              Have questions about EduLMS, planning a multi-school setup,
              or simply want to understand how the platform can fit your
              school? We would love to hear from you.
            </p>

            <div className="contact-page__hero-meta">
              <div>
                <CheckCircle2 size={17} />
                <span>School-focused platform</span>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Multi-tenant ready</span>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Demo &amp; inquiries welcome</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT MAIN */}
      <section className="contact-page__main">
        <div className="public-container">
          <div className="contact-page__layout">
            {/* LEFT INFORMATION */}
            <aside className="contact-page__info">
              <div className="contact-page__info-label">
                <span />
                Contact Our Team
              </div>

              <h2>
                Have a question?
                <span> We're here to help.</span>
              </h2>

              <p className="contact-page__description">
                Whether you're exploring an LMS for one school or managing
                multiple schools, send us your questions and requirements.
                We'll use your message to better understand what you're
                looking for.
              </p>

              <div className="contact-page__contact-list">
                <div className="contact-page__contact-item">
                  <div className="contact-page__contact-icon">
                    <Mail size={20} />
                  </div>

                  <div className="contact-page__contact-content">
                    <span>Email</span>
                    <strong>Contact through the form</strong>
                    <p>
                      Send your inquiry using the form and the team can
                      follow up with you.
                    </p>
                  </div>
                </div>

                <div className="contact-page__contact-item">
                  <div className="contact-page__contact-icon">
                    <Phone size={20} />
                  </div>

                  <div className="contact-page__contact-content">
                    <span>Phone</span>
                    <strong>Available on request</strong>
                    <p>
                      Include your phone number if you would prefer
                      a direct follow-up.
                    </p>
                  </div>
                </div>

                <div className="contact-page__contact-item">
                  <div className="contact-page__contact-icon">
                    <MapPin size={20} />
                  </div>

                  <div className="contact-page__contact-content">
                    <span>Location</span>
                    <strong>Johar Town, Lahore</strong>
                    <p>Lahore, Punjab, Pakistan</p>
                  </div>
                </div>

                <div className="contact-page__contact-item">
                  <div className="contact-page__contact-icon">
                    <MessageSquare size={20} />
                  </div>

                  <div className="contact-page__contact-content">
                    <span>General Inquiries</span>
                    <strong>Questions about EduLMS</strong>
                    <p>
                      Ask about school setup, features, workflows,
                      multi-tenancy, or the demo process.
                    </p>
                  </div>
                </div>
              </div>

              <div className="contact-page__note">
                <div className="contact-page__note-icon">
                  <CheckCircle2 size={19} />
                </div>

                <div>
                  <strong>Planning for multiple schools?</strong>
                  <span>
                    Mention your school structure in the message so we
                    can understand your multi-tenant requirements.
                  </span>
                </div>
              </div>
            </aside>

            {/* FORM / SUCCESS CARD */}
            <div
              ref={formCardRef}
              className={`contact-page__form-card ${
                submitted ? "contact-page__form-card--success" : ""
              }`}
            >
              {submitted ? (
                <div className="contact-page__success">
                  <div className="contact-page__success-icon">
                    <CheckCircle2 size={32} />
                  </div>

                  <span className="contact-page__success-label">
                    Message Sent Successfully
                  </span>

                  <h2>Thank You!</h2>

                  <p>
                    Your message has been submitted successfully.
                    Our team will review your inquiry and get back
                    to you soon.
                  </p>

                  <button
                    type="button"
                    className="contact-page__success-button"
                    onClick={handleSendAnotherMessage}
                  >
                    Send Another Message
                    <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <>
                  {/* FORM HEADER */}
                  <div className="contact-page__form-header">
                    <div>
                      <span>Send a Message</span>
                      <h2>How can we help?</h2>
                      <p>
                        Tell us a little about your question or requirements.
                        Fields marked with <strong>*</strong> are required.
                      </p>
                    </div>

                    <div className="contact-page__form-icon">
                      <Send size={21} />
                    </div>
                  </div>

                  <form
                    className="contact-page__form"
                    onSubmit={handleSubmit}
                    noValidate
                  >
                    <div className="contact-page__fields">
                      {/* FULL NAME */}
                      <div className="contact-page__field">
                        <label htmlFor="fullName">
                          Full Name <span>*</span>
                        </label>

                        <input
                          id="fullName"
                          type="text"
                          name="fullName"
                          autoComplete="name"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                          required
                          aria-invalid={Boolean(validationErrors.fullName)}
                          aria-describedby={
                            validationErrors.fullName
                              ? "fullName-error"
                              : undefined
                          }
                        />

                        {validationErrors.fullName && (
                          <small
                            id="fullName-error"
                            className="contact-page__field-error"
                          >
                            {validationErrors.fullName}
                          </small>
                        )}
                      </div>

                      {/* EMAIL */}
                      <div className="contact-page__field">
                        <label htmlFor="email">
                          Email <span>*</span>
                        </label>

                        <input
                          id="email"
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          required
                          aria-invalid={Boolean(validationErrors.email)}
                          aria-describedby={
                            validationErrors.email
                              ? "email-error"
                              : undefined
                          }
                        />

                        {validationErrors.email && (
                          <small
                            id="email-error"
                            className="contact-page__field-error"
                          >
                            {validationErrors.email}
                          </small>
                        )}
                      </div>

                      {/* PHONE */}
                      <div className="contact-page__field">
                        <label htmlFor="phone">
                          Phone
                          <span className="contact-page__optional">
                            Optional
                          </span>
                        </label>

                        <input
                          id="phone"
                          type="tel"
                          name="phone"
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+92 300 1234567"
                          aria-invalid={Boolean(validationErrors.phone)}
                          aria-describedby={
                            validationErrors.phone
                              ? "phone-error"
                              : undefined
                          }
                        />

                        {validationErrors.phone && (
                          <small
                            id="phone-error"
                            className="contact-page__field-error"
                          >
                            {validationErrors.phone}
                          </small>
                        )}
                      </div>

                      {/* SCHOOL NAME */}
                      <div className="contact-page__field">
                        <label htmlFor="schoolName">
                          Organization / School Name
                          <span className="contact-page__optional">
                            Optional
                          </span>
                        </label>

                        <input
                          id="schoolName"
                          type="text"
                          name="schoolName"
                          value={formData.schoolName}
                          onChange={handleChange}
                          placeholder="Enter school name"
                          aria-invalid={Boolean(
                            validationErrors.schoolName
                          )}
                          aria-describedby={
                            validationErrors.schoolName
                              ? "schoolName-error"
                              : undefined
                          }
                        />

                        {validationErrors.schoolName && (
                          <small
                            id="schoolName-error"
                            className="contact-page__field-error"
                          >
                            {validationErrors.schoolName}
                          </small>
                        )}
                      </div>

                      {/* SUBJECT */}
                      <div className="contact-page__field contact-page__field--full">
                        <label htmlFor="subject">
                          Subject <span>*</span>
                        </label>

                        <select
                          id="subject"
                          name="subject"
                          value={formData.subject}
                          onChange={handleChange}
                          required
                          aria-invalid={Boolean(validationErrors.subject)}
                          aria-describedby={
                            validationErrors.subject
                              ? "subject-error"
                              : undefined
                          }
                        >
                          <option value="">Select a subject</option>
                          <option value="general-inquiry">
                            General Inquiry
                          </option>
                          <option value="lms-information">
                            LMS Information
                          </option>
                          <option value="multi-school">
                            Multi-School Setup
                          </option>
                          <option value="request-demo">
                            Request a Demo
                          </option>
                          <option value="technical-question">
                            Technical Question
                          </option>
                          <option value="support">Support</option>
                          <option value="other">Other</option>
                        </select>

                        {validationErrors.subject && (
                          <small
                            id="subject-error"
                            className="contact-page__field-error"
                          >
                            {validationErrors.subject}
                          </small>
                        )}
                      </div>

                      {/* MESSAGE */}
                      <div className="contact-page__field contact-page__field--full">
                        <label htmlFor="message">
                          Message <span>*</span>
                        </label>

                        <textarea
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          rows={7}
                          placeholder="Tell us how we can help or what you would like to know about EduLMS..."
                          required
                          aria-invalid={Boolean(validationErrors.message)}
                          aria-describedby={
                            validationErrors.message
                              ? "message-error"
                              : undefined
                          }
                        />

                        {validationErrors.message && (
                          <small
                            id="message-error"
                            className="contact-page__field-error"
                          >
                            {validationErrors.message}
                          </small>
                        )}
                      </div>
                    </div>

                    {/* API / SERVER ERROR */}
                    {error && (
                      <div
                        ref={errorRef}
                        className="contact-page__error"
                        role="alert"
                        aria-live="assertive"
                      >
                        {error}
                      </div>
                    )}

                    {/* SUBMIT */}
                    <div className="contact-page__form-footer">
                      <p>
                        Please provide enough information for our team
                        to understand your inquiry.
                      </p>

                      <button
                        type="submit"
                        className="contact-page__submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          "Sending..."
                        ) : (
                          <>
                            Send Message
                            <ArrowRight size={18} />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Contact;