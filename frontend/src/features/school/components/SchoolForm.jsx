
import {
  useEffect,
  useState,
} from "react";

import styles from "./SchoolForm.module.css";
import { toast } from "react-toastify";
import {
  checkLength,
  checkOptionalLength,
  checkEmail,
  checkPhone,
  firstError,
} from "../../../utils/validators";

function SchoolForm({
  school,
  onSubmit,
  onCancel,
}) {
  const initialState = {
    name: "",
    email: "",
    phone: "",
    address: "",
  };

  const [formData, setFormData] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);

  // ============================================
  // LOAD DATA FOR EDIT
  // ============================================

  useEffect(() => {
    if (school) {
      setFormData({
        name: school.name || "",
        email: school.email || "",
        phone: school.phone || "",
        address: school.address || "",
      });
    } else {
      setFormData(initialState);
    }
  }, [school]);

  // ============================================
  // INPUT CHANGE
  // ============================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ============================================
  // SUBMIT
  // ============================================

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = firstError(
      checkLength(formData.name, "School name", 2, 150),
      checkEmail(formData.email),
      checkPhone(formData.phone),
      checkOptionalLength(formData.address, "Address", 255)
    );

    if (validationError) {
      toast.error(validationError);
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(formData);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
    >
      {/* ========================================
          FORM HEADER
      ======================================== */}

      <div className={styles.formHeader}>
        <div>
          <h2 className={styles.title}>
            {school ? "Edit School" : "Create School"}
          </h2>

          <p className={styles.description}>
            {school
              ? "Update the school information below."
              : "Add a new school to your system."}
          </p>
        </div>
      </div>

      {/* ========================================
          NAME
      ======================================== */}

      <div className={styles.field}>
        <label
          className={styles.label}
          htmlFor="school-name"
        >
          School Name
        </label>

        <input
          id="school-name"
          className={styles.input}
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter school name"
          autoComplete="organization"
          required
          disabled={submitting}
        />
      </div>

      {/* ========================================
          EMAIL
      ======================================== */}

      <div className={styles.field}>
        <label
          className={styles.label}
          htmlFor="school-email"
        >
          Email
        </label>

        <input
          id="school-email"
          className={styles.input}
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="school@example.com"
          autoComplete="email"
          required
          disabled={submitting}
        />
      </div>

      {/* ========================================
          PHONE
      ======================================== */}

      <div className={styles.field}>
        <label
          className={styles.label}
          htmlFor="school-phone"
        >
          Phone
        </label>

        <input
          id="school-phone"
          className={styles.input}
          type="text"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="Enter phone number"
          autoComplete="tel"
          disabled={submitting}
        />
      </div>

      {/* ========================================
          ADDRESS
      ======================================== */}

      <div className={styles.field}>
        <label
          className={styles.label}
          htmlFor="school-address"
        >
          Address
        </label>

        <textarea
          id="school-address"
          className={styles.textarea}
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="Enter school address"
          autoComplete="street-address"
          disabled={submitting}
          rows="4"
        />
      </div>

      {/* ========================================
          ACTIONS
      ======================================== */}

      <div className={styles.actions}>
        <button
          className={`${styles.button} ${styles.submitButton}`}
          type="submit"
          disabled={submitting}
        >
          {submitting
            ? "Saving..."
            : school
              ? "Update School"
              : "Create School"}
        </button>

        <button
          className={`${styles.button} ${styles.cancelButton}`}
          type="button"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default SchoolForm;

