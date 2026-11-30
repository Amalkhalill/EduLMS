const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const User = sequelize.define(
  "User",
  {
    // =========================
    // USER ID
    // =========================
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // =========================
    // BASIC INFORMATION
    // =========================
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },

    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    address: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // =========================
    // PASSWORD
    // =========================
    // NULL until invited user
    // creates their password.
    password: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // =========================
    // ROLE
    // =========================
    role: {
      type: DataTypes.ENUM(
        "super_admin",
        "admin",
        "teacher",
        "student"
      ),
      allowNull: false,
      defaultValue: "student",
    },
    // =========================
    // THEME PREFERENCE
    // =========================
    themePreference: {
      type: DataTypes.ENUM("light", "dark"),
      allowNull: false,
      defaultValue: "light",
    },

    // =========================
    // SCHOOL
    // =========================
    // Super Admin can have NULL.
    // Admin, Teacher and Student
    // normally belong to a school.
    schoolId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // =========================
    // CLASS
    // =========================
    // Used for students.
    // A student belongs to one class.
    classId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // =========================
    // ACCOUNT STATUS
    // =========================
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },

    // =========================
    // EMAIL VERIFICATION
    // =========================
    isVerified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    emailVerificationToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    emailVerificationExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    lastVerificationEmailSent: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // =========================
    // INVITATION / FIRST PASSWORD
    // =========================
    passwordSetupToken: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    passwordSetupExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // =========================
    // REFRESH TOKEN
    // =========================
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // =========================
    // PASSWORD RESET
    // =========================
    resetPasswordToken: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    resetPasswordExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = User;