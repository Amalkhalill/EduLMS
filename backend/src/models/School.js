const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const School = sequelize.define(
  "School",
  {
    // =========================
    // SCHOOL ID
    // =========================
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // =========================
    // SCHOOL NAME
    // =========================
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    // =========================
    // SCHOOL CODE
    // =========================
    // Example: SCHOOL-LHR-001
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },

    // =========================
    // SCHOOL EMAIL
    // =========================
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },

    // =========================
    // PHONE
    // =========================
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // =========================
    // ADDRESS
    // =========================
    address: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // =========================
    // SCHOOL STATUS
    // =========================
    status: {
      type: DataTypes.ENUM(
        "pending",
        "active",
        "inactive"
      ),
      allowNull: false,
      defaultValue: "pending",
    },


    logoUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    primaryColor: {
      type: DataTypes.STRING(7),
      allowNull: false,
      defaultValue: "#2563EB",
    },

    secondaryColor: {
      type: DataTypes.STRING(7),
      allowNull: false,
      defaultValue: "#0F172A",
    },

    themeMode: {
      type: DataTypes.ENUM("light", "dark"),
      allowNull: false,
      defaultValue: "light",
    },

    faviconUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    // =========================
    // CREATED BY
    // =========================
    // User ID of the Super Admin
    // who created this school.
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = School;