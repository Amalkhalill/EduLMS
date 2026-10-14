
export const validateRequestDemoForm = (formData) => {
  const errors = {};

  // 1. Full Name
  if (!formData.fullName.trim()) {
    errors.fullName = "Full name is required.";
  } else if (formData.fullName.trim().length < 3) {
    errors.fullName = "Full name must be at least 3 characters.";
  }

  // 2. Designation
  if (!formData.designation) {
    errors.designation = "Please select your designation.";
  }

  // 3. Institute / School Name
  if (!formData.instituteName.trim()) {
    errors.instituteName = "School or institute name is required.";
  } else if (formData.instituteName.trim().length < 2) {
    errors.instituteName =
      "School name must be at least 2 characters.";
  }

  // 4. School Setup
  if (
    !["single-school", "multiple-schools"].includes(
      formData.schoolSetup
    )
  ) {
    errors.schoolSetup = "Please select a valid school setup.";
  }

  // 5. Number of Schools
  const numberOfSchools = Number(formData.numberOfSchools);

  if (
    formData.numberOfSchools === "" ||
    !Number.isInteger(numberOfSchools) ||
    numberOfSchools < 1
  ) {
    errors.numberOfSchools =
      "Enter a valid number of schools (minimum 1).";
  } else if (
    formData.schoolSetup === "single-school" &&
    numberOfSchools !== 1
  ) {
    errors.numberOfSchools =
      "For a single-school setup, the number of schools must be 1.";
  }

  // 6. Number of Students
  const numberOfStudents = Number(formData.numberOfStudents);

  if (
    formData.numberOfStudents.trim() === "" ||
    !Number.isInteger(numberOfStudents) ||
    numberOfStudents < 1
  ) {
    errors.numberOfStudents =
      "Enter a valid number of students (minimum 1).";
  }

  // 7. City
  if (!formData.city.trim()) {
    errors.city = "City is required.";
  } else if (formData.city.trim().length < 2) {
    errors.city = "City must be at least 2 characters.";
  }

  // 8. Country
  if (!formData.country.trim()) {
    errors.country = "Please select a country.";
  }

  // 9. Phone
  const phone = formData.phone.trim();
  const phoneDigits = phone.replace(/\D/g, "");

  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (
    !/^[+\d][\d\s().-]*$/.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Please enter a valid phone number.";
  }

  // 10. Email
  const email = formData.email.trim();

  if (!email) {
    errors.email = "Email address is required.";
  } else if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = "Please enter a valid email address.";
  }

  // 11. School Website (optional)
  const website = formData.website.trim();

  if (website) {
    try {
      const url = new URL(
        /^https?:\/\//i.test(website)
          ? website
          : `https://${website}`
      );

      if (
        !["http:", "https:"].includes(url.protocol) ||
        !url.hostname.includes(".") ||
        url.hostname.startsWith(".") ||
        url.hostname.endsWith(".")
      ) {
        errors.website = "Please enter a valid website URL.";
      }
    } catch {
      errors.website = "Please enter a valid website URL.";
    }
  }

  return errors;
};
