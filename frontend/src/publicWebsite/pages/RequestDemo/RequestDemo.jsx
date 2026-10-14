
import { useState, useRef } from "react";
import axios from "axios";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Users,
} from "lucide-react";

import "./RequestDemo.css";
import { validateRequestDemoForm } from "./RequestDemoValidator";

const initialFormData = {
  fullName: "",
  designation: "",
  instituteName: "",
  schoolSetup: "single-school",
  numberOfSchools: "1",
  numberOfStudents: "",
  city: "",
  country: "Pakistan",
  phone: "",
  email: "",
  website: "",
};

function RequestDemo() {
  const formCardRef = useRef(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [formData, setFormData] = useState({ ...initialFormData });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");


  const handleChange = (event) => {
    const { name, value } = event.target;

    const updatedFormData = {
      ...formData,
      [name]: value,
      ...(name === "schoolSetup" && value === "single-school"
        ? { numberOfSchools: "1" }
        : {}),
    };

    setFormData(updatedFormData);

    if (submitted) {
      setSubmitted(false);
    }

    if (error) {
      setError("");
    }

    // Update field errors when the user edits the form.
    if (Object.keys(validationErrors).length > 0) {
      setValidationErrors(validateRequestDemoForm(updatedFormData));
    }
  };
  const focusFirstInvalidField = (errors) => {
    const fieldOrder = [
      "fullName",
      "designation",
      "phone",
      "email",
      "instituteName",
      "schoolSetup",
      "numberOfSchools",
      "numberOfStudents",
      "city",
      "country",
      "website",
    ];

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


  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    const errors = validateRequestDemoForm(formData);

    setValidationErrors(errors);
    setError("");

    // Stop API request when validation fails.
    if (Object.keys(errors).length > 0) {
      focusFirstInvalidField(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/demo-requests",
        {
          fullName: formData.fullName.trim(),
          designation: formData.designation,
          instituteName: formData.instituteName.trim(),
          schoolSetup: formData.schoolSetup,
          numberOfSchools: Number(formData.numberOfSchools),
          numberOfStudents: Number(formData.numberOfStudents),
          city: formData.city.trim(),
          country: formData.country,
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          website: formData.website.trim(),
        }
      );

      if (response.data.success) {
        setValidationErrors({});
        setSubmitted(true);

        requestAnimationFrame(() => {
          formCardRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      } else {
        setError(
          response.data.message ||
          "Unable to submit your demo request. Please try again."
        );
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to submit your demo request. Please try again.";

      setError(message);

      requestAnimationFrame(() => {
        formCardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitAnotherRequest = () => {
    setFormData({ ...initialFormData });
    setValidationErrors({});
    setError("");
    setIsSubmitting(false);
    setSubmitted(false);
  };

  return (
    <main className="request-demo-page">
      <section className="request-demo-page__hero">
        <div className="request-demo-page__hero-glow request-demo-page__hero-glow--one"></div>
        <div className="request-demo-page__hero-glow request-demo-page__hero-glow--two"></div>

        <div className="public-container">
          <div className="request-demo-page__hero-content">
            <span className="request-demo-page__eyebrow">
              <span></span>
              Book a Free Demo
            </span>

            <h1>
              See How EduLMS Can
              <span> Simplify Your School.</span>
            </h1>

            <p>
              Tell us about your school, users and learning environment.
              We’ll use your information to understand your requirements
              and show you how the multi-tenant LMS can fit your needs.
            </p>
          </div>
        </div>
      </section>

      <section className="request-demo-page__main">
        <div className="public-container">
          <div
            className={`request-demo-page__layout ${submitted ? "request-demo-page__layout--success" : ""
              }`}
          >
            {/* LEFT INFORMATION */}
            <aside className="request-demo-page__info">
              <div className="request-demo-page__info-label">
                <span></span>
                Why Request a Demo?
              </div>

              <h2>
                Explore the platform
                <span> around your school.</span>
              </h2>

              <p className="request-demo-page__info-description">
                Every school has a different structure. Your information
                helps us understand whether you manage one school or
                multiple schools and what your LMS requirements look like.
              </p>

              <div className="request-demo-page__benefits">
                <div className="request-demo-page__benefit">
                  <div className="request-demo-page__benefit-icon">
                    <Building2 size={20} />
                  </div>

                  <div>
                    <h3>Multi-School Management</h3>
                    <p>
                      Understand how multiple schools can be organized
                      within one centralized LMS.
                    </p>
                  </div>
                </div>

                <div className="request-demo-page__benefit">
                  <div className="request-demo-page__benefit-icon">
                    <Users size={20} />
                  </div>

                  <div>
                    <h3>Users &amp; Roles</h3>
                    <p>
                      See how administrators, teachers and students
                      work within role-based access.
                    </p>
                  </div>
                </div>

                <div className="request-demo-page__benefit">
                  <div className="request-demo-page__benefit-icon">
                    <GraduationCap size={20} />
                  </div>

                  <div>
                    <h3>Academic Management</h3>
                    <p>
                      Explore classes, subjects and everyday academic
                      management in one environment.
                    </p>
                  </div>
                </div>

                <div className="request-demo-page__benefit">
                  <div className="request-demo-page__benefit-icon">
                    <ClipboardList size={20} />
                  </div>

                  <div>
                    <h3>Assignments &amp; Learning</h3>
                    <p>
                      Understand how teachers manage assignments and
                      how students submit their work.
                    </p>
                  </div>
                </div>

                <div className="request-demo-page__benefit">
                  <div className="request-demo-page__benefit-icon">
                    <LayoutDashboard size={20} />
                  </div>

                  <div>
                    <h3>Dashboards &amp; Reports</h3>
                    <p>
                      Get a clear view of school activities through
                      focused dashboards and reports.
                    </p>
                  </div>
                </div>
              </div>

              <div className="request-demo-page__info-note">
                <CheckCircle2 size={19} />

                <div>
                  <strong>Built for school environments</strong>
                  <span>
                    Your demo discussion can be based on your actual
                    school structure and requirements.
                  </span>
                </div>
              </div>
            </aside>

            {/* FORM / SUCCESS CARD */}
            <div
              ref={formCardRef}
              className="request-demo-page__form-card"
            >
              {submitted ? (
                /* SUCCESS STATE */
                <div className="request-demo-page__success">
                  <div className="request-demo-page__success-icon">
                    <CheckCircle2 size={32} />
                  </div>

                  <h2>Thank You!</h2>

                  <p>
                    Your demo request has been submitted successfully.
                    Our team will review your information and get back
                    to you soon.
                  </p>

                  <button
                    type="button"
                    onClick={handleSubmitAnotherRequest}
                    className="request-demo-page__success-button"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                /* FORM STATE */
                <>
                  <div className="request-demo-page__form-header">
                    <div>
                      <span>Demo Request</span>
                      <h2>Tell us about your school</h2>
                      <p>
                        Fields marked with <strong>*</strong> are required.
                      </p>
                    </div>

                    <div className="request-demo-page__form-icon">
                      <Building2 size={22} />
                    </div>
                  </div>

                  
                  <form
                    className="request-demo-page__form"
                    onSubmit={handleSubmit}
                    noValidate
                  >
                    {/* CONTACT INFORMATION */}
                    <div className="request-demo-page__section">
                      <div className="request-demo-page__section-heading">
                        <span>01</span>
                        <div>
                          <h3>Contact Information</h3>
                          <p>Tell us who we’ll be speaking with.</p>
                        </div>
                      </div>

                      <div className="request-demo-page__fields">
                        {/* FULL NAME */}
                        <div className="request-demo-page__field">
                          <label htmlFor="fullName">
                            Full Name <span>*</span>
                          </label>
                          <input
                            id="fullName"
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            required
                            aria-invalid={Boolean(validationErrors.fullName)}
                            aria-describedby={
                              validationErrors.fullName ? "fullName-error" : undefined
                            }
                          />
                          {validationErrors.fullName && (
                            <small id="fullName-error" className="request-demo-page__field-error">
                              {validationErrors.fullName}
                            </small>
                          )}
                        </div>

                        {/* DESIGNATION */}
                        <div className="request-demo-page__field">
                          <label htmlFor="designation">
                            Your Designation <span>*</span>
                          </label>
                          <select
                            id="designation"
                            name="designation"
                            value={formData.designation}
                            onChange={handleChange}
                            required
                            aria-invalid={Boolean(validationErrors.designation)}
                            aria-describedby={
                              validationErrors.designation ? "designation-error" : undefined
                            }
                          >
                            <option value="">Select designation</option>
                            <option value="school-owner">School Owner</option>
                            <option value="principal">Principal</option>
                            <option value="school-admin">School Administrator</option>
                            <option value="it-admin">IT Administrator</option>
                            <option value="director">Director</option>
                            <option value="teacher">Teacher</option>
                            <option value="other">Other</option>
                          </select>
                          {validationErrors.designation && (
                            <small id="designation-error" className="request-demo-page__field-error">
                              {validationErrors.designation}
                            </small>
                          )}
                        </div>

                        {/* PHONE */}
                        <div className="request-demo-page__field">
                          <label htmlFor="phone">
                            Phone <span>*</span>
                          </label>
                          <input
                            id="phone"
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+92 300 1234567"
                            required
                            aria-invalid={Boolean(validationErrors.phone)}
                            aria-describedby={
                              validationErrors.phone ? "phone-error" : undefined
                            }
                          />
                          {validationErrors.phone && (
                            <small id="phone-error" className="request-demo-page__field-error">
                              {validationErrors.phone}
                            </small>
                          )}
                        </div>

                        {/* EMAIL */}
                        <div className="request-demo-page__field">
                          <label htmlFor="email">
                            Email <span>*</span>
                          </label>
                          <input
                            id="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            required
                            aria-invalid={Boolean(validationErrors.email)}
                            aria-describedby={
                              validationErrors.email ? "email-error" : undefined
                            }
                          />
                          {validationErrors.email && (
                            <small id="email-error" className="request-demo-page__field-error">
                              {validationErrors.email}
                            </small>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* SCHOOL INFORMATION */}
                    <div className="request-demo-page__section">
                      <div className="request-demo-page__section-heading">
                        <span>02</span>
                        <div>
                          <h3>School Information</h3>
                          <p>Help us understand your school environment.</p>
                        </div>
                      </div>

                      <div className="request-demo-page__fields">
                        {/* INSTITUTE NAME */}
                        <div className="request-demo-page__field request-demo-page__field--full">
                          <label htmlFor="instituteName">
                            Institute / School Name <span>*</span>
                          </label>
                          <input
                            id="instituteName"
                            type="text"
                            name="instituteName"
                            value={formData.instituteName}
                            onChange={handleChange}
                            placeholder="Enter school or institute name"
                            required
                            aria-invalid={Boolean(validationErrors.instituteName)}
                            aria-describedby={
                              validationErrors.instituteName ? "instituteName-error" : undefined
                            }
                          />
                          {validationErrors.instituteName && (
                            <small id="instituteName-error" className="request-demo-page__field-error">
                              {validationErrors.instituteName}
                            </small>
                          )}
                        </div>

                        {/* SCHOOL SETUP */}
                        <div className="request-demo-page__field">
                          <label htmlFor="schoolSetup">
                            School Setup <span>*</span>
                          </label>
                          <select
                            id="schoolSetup"
                            name="schoolSetup"
                            value={formData.schoolSetup}
                            onChange={handleChange}
                            required
                            aria-invalid={Boolean(validationErrors.schoolSetup)}
                            aria-describedby={
                              validationErrors.schoolSetup ? "schoolSetup-error" : undefined
                            }
                          >
                            <option value="single-school">Single School</option>
                            <option value="multiple-schools">
                              Multiple Schools / School Network
                            </option>
                          </select>
                          {validationErrors.schoolSetup && (
                            <small id="schoolSetup-error" className="request-demo-page__field-error">
                              {validationErrors.schoolSetup}
                            </small>
                          )}
                          <small>This helps us understand your tenant setup.</small>
                        </div>

                        {/* NUMBER OF SCHOOLS */}
                        <div className="request-demo-page__field">
                          <label htmlFor="numberOfSchools">
                            Number of Schools <span>*</span>
                          </label>
                          <input
                            id="numberOfSchools"
                            type="number"
                            name="numberOfSchools"
                            value={formData.numberOfSchools}
                            onChange={handleChange}
                            min="1"
                            step="1"
                            placeholder="e.g. 1"
                            required
                            aria-invalid={Boolean(validationErrors.numberOfSchools)}
                            aria-describedby={
                              validationErrors.numberOfSchools
                                ? "numberOfSchools-error"
                                : undefined
                            }
                          />
                          {validationErrors.numberOfSchools && (
                            <small id="numberOfSchools-error" className="request-demo-page__field-error">
                              {validationErrors.numberOfSchools}
                            </small>
                          )}
                          <small>Enter 1 if you manage a single school.</small>
                        </div>

                        {/* NUMBER OF STUDENTS */}
                        <div className="request-demo-page__field">
                          <label htmlFor="numberOfStudents">
                            Number of Students <span>*</span>
                          </label>
                          <input
                            id="numberOfStudents"
                            type="number"
                            name="numberOfStudents"
                            value={formData.numberOfStudents}
                            onChange={handleChange}
                            min="1"
                            step="1"
                            placeholder="e.g. 500"
                            required
                            aria-invalid={Boolean(validationErrors.numberOfStudents)}
                            aria-describedby={
                              validationErrors.numberOfStudents
                                ? "numberOfStudents-error"
                                : undefined
                            }
                          />
                          {validationErrors.numberOfStudents && (
                            <small id="numberOfStudents-error" className="request-demo-page__field-error">
                              {validationErrors.numberOfStudents}
                            </small>
                          )}
                        </div>

                        {/* CITY */}
                        <div className="request-demo-page__field">
                          <label htmlFor="city">
                            City <span>*</span>
                          </label>
                          <input
                            id="city"
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            placeholder="Enter city"
                            required
                            aria-invalid={Boolean(validationErrors.city)}
                            aria-describedby={validationErrors.city ? "city-error" : undefined}
                          />
                          {validationErrors.city && (
                            <small id="city-error" className="request-demo-page__field-error">
                              {validationErrors.city}
                            </small>
                          )}
                        </div>

                        {/* COUNTRY */}
                        <div className="request-demo-page__field">
                          <label htmlFor="country">
                            Country <span>*</span>
                          </label>
                          <select
                            id="country"
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            required
                            aria-invalid={Boolean(validationErrors.country)}
                            aria-describedby={
                              validationErrors.country ? "country-error" : undefined
                            }
                          >
                            <option value="Pakistan">Pakistan</option>
                            <option value="United Arab Emirates">United Arab Emirates</option>
                            <option value="Saudi Arabia">Saudi Arabia</option>
                            <option value="United Kingdom">United Kingdom</option>
                            <option value="United States">United States</option>
                            <option value="Other">Other</option>
                          </select>
                          {validationErrors.country && (
                            <small id="country-error" className="request-demo-page__field-error">
                              {validationErrors.country}
                            </small>
                          )}
                        </div>

                        {/* WEBSITE - OPTIONAL */}
                        <div className="request-demo-page__field request-demo-page__field--full">
                          <label htmlFor="website">
                            School Website
                            <span className="request-demo-page__optional">Optional</span>
                          </label>
                          <input
                            id="website"
                            type="url"
                            name="website"
                            value={formData.website}
                            onChange={handleChange}
                            placeholder="https://www.yourschool.com"
                            aria-invalid={Boolean(validationErrors.website)}
                            aria-describedby={
                              validationErrors.website ? "website-error" : undefined
                            }
                          />
                          {validationErrors.website && (
                            <small id="website-error" className="request-demo-page__field-error">
                              {validationErrors.website}
                            </small>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* API / SUBMISSION ERROR */}
                    {error && (
                      <div className="request-demo-page__error" role="alert">
                        {error}
                      </div>
                    )}

                    {/* FORM FOOTER */}
                    <div className="request-demo-page__form-footer">
                      <p>
                        By submitting this form, you are providing the information needed to
                        discuss your school and LMS environment.
                      </p>

                      <button
                        type="submit"
                        className="request-demo-page__submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          "Submitting..."
                        ) : (
                          <>
                            Submit Request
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

export default RequestDemo;
