const AppError = require("../utils/AppError");

const validateDemoRequest = (data) => {
  const {
    fullName,
    designation,
    instituteName,
    schoolSetup,
    numberOfSchools,
    numberOfStudents,
    city,
    country,
    phone,
    email,
    website,
  } = data;

  if (!fullName?.trim()) {
    throw new AppError(
      "Full name is required.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (!designation?.trim()) {
    throw new AppError(
      "Designation is required.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (!instituteName?.trim()) {
    throw new AppError(
      "Institute name is required.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (!["single-school", "multiple-schools"].includes(schoolSetup)) {
    throw new AppError(
      "Invalid school setup.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (
    !Number.isInteger(Number(numberOfSchools)) ||
    Number(numberOfSchools) < 1
  ) {
    throw new AppError(
      "Number of schools must be at least 1.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (
    !Number.isInteger(Number(numberOfStudents)) ||
    Number(numberOfStudents) < 1
  ) {
    throw new AppError(
      "Number of students must be at least 1.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (!city?.trim()) {
    throw new AppError(
      "City is required.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (!country?.trim()) {
    throw new AppError(
      "Country is required.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (!phone?.trim()) {
    throw new AppError(
      "Phone number is required.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (!email?.trim()) {
    throw new AppError(
      "Email is required.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const emailRegex =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    throw new AppError(
      "Please provide a valid email address.",
      400,
      "VALIDATION_ERROR"
    );
  }

  return true;
};

module.exports = validateDemoRequest;