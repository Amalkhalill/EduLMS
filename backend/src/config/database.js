const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "postgres",
    logging: false,
  }
);

const connectDB = async () => {
  try {
    // =========================
    // DATABASE CONNECTION
    // =========================

    await sequelize.authenticate();

    console.log("Database connected successfully");

    // =========================
    // LOAD MODELS + ASSOCIATIONS
    // =========================

    require("../models");

    // =========================
    // SYNC DATABASE
    // =========================

    await sequelize.sync({ alter: true });  //Mere models aur database tables ko sync karo

    console.log("Database synchronized successfully");
  } catch (error) {
    console.error("Database connection failed:", error.message);

    throw error;
  }
};

module.exports = {
  sequelize,
  connectDB,
};