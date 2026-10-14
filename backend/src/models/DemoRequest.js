const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const DemoRequest = sequelize.define(
  "DemoRequest",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    designation: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    instituteName: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    schoolSetup: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    numberOfSchools: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    numberOfStudents: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    city: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    country: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    website: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = DemoRequest;