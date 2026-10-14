// ContactValidator.js

export const validateContactForm = (formData) => {
  const errors = {};

  const fullName = formData.fullName.trim();
  const email = formData.email.trim();
  const phone = formData.phone.trim();
  const subject = formData.subject.trim();
  const message = formData.message.trim();

  // Full Name validation
  if (!fullName) {
    errors.fullName = "Full name is required.";
  } else if (fullName.length < 2) {
    errors.fullName = "Name must be at least 2 characters.";
  } else if (!/^[\p{L}\p{M}\s.'-]+$/u.test(fullName)) {
    errors.fullName = "Please enter a valid name.";
  }

  // Email validation
  if (!email) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  // Phone is optional, but validate it if provided
  if (phone) {
    const digits = phone.replace(/\D/g, "");

    if (!/^[+\d().\s-]+$/.test(phone) ||
        digits.length < 7 ||
        digits.length > 15) {
      errors.phone = "Please enter a valid phone number.";
    }
  }

  // Subject validation
  if (!subject) {
    errors.subject = "Please select a subject.";
  }

  // Message validation
  if (!message) {
    errors.message = "Message is required.";
  } else if (message.length < 10) {
    errors.message = "Message must be at least 10 characters.";
  }

  return errors;
};