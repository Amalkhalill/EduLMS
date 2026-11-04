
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

    // Database connection pool configuration
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);


const logPoolStatus = () => {
  const pool = sequelize.connectionManager.pool;

  console.log("[DB POOL]", {
    size: pool?.size,
    available: pool?.available,
    using: pool?.using,
    waiting: pool?.waiting,
  });
};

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

    console.log("Models and associations loaded successfully");
  } catch (error) {
    console.error("Database connection failed:", error.message);

    throw error;
  }
};

module.exports = {
  sequelize,
  connectDB,
};
