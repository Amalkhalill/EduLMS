"use strict";

const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const PlatformBranding = sequelize.define(
  "PlatformBranding",
  {
    // Fixed primary key ensures the application uses one platform record.
    key: {
      type: DataTypes.STRING(20),
      primaryKey: true,
      allowNull: false,
      defaultValue: "default",
      validate: {
        isIn: [["default"]],
      },
    },

    platformName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: "EduLMS",
      validate: {
        notEmpty: true,
        len: [1, 100],
      },
    },

    logoUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    primaryColor: {
      type: DataTypes.STRING(7),
      allowNull: false,
      defaultValue: "#2563EB",
      validate: {
        is: /^#[0-9A-Fa-f]{6}$/,
      },
    },

    secondaryColor: {
      type: DataTypes.STRING(7),
      allowNull: false,
      defaultValue: "#0F172A",
      validate: {
        is: /^#[0-9A-Fa-f]{6}$/,
      },
    },

    themeMode: {
      type: DataTypes.STRING(5),
      allowNull: false,
      defaultValue: "light",
      validate: {
        isIn: [["light", "dark"]],
      },
    },

    faviconUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: "PlatformBrandings",
    timestamps: true,
  }
);

module.exports = PlatformBranding;