require("dotenv").config();

const bcrypt = require("bcryptjs");

const { sequelize } = require("../src/config/database");
const User = require("../src/models/User");

const createSuperAdmin = async () => {
  try {
    await sequelize.authenticate();

    console.log("Database connected");

    const existingAdmin = await User.findOne({
      where: {
        role: "super_admin",
      },
    });

    if (existingAdmin) {
      console.log("Super admin already exists");
      process.exit();
    }

    const hashedPassword = await bcrypt.hash(
      "Admin@123",
      10
    );

    const admin = await User.create({
      firstName: "Super",
      lastName: "Admin",
      email: "ammalkhaalil@gmail.com",
      password: hashedPassword,
      role: "super_admin",
      isVerified: true,
    });

    console.log(
      "Super Admin created:",
      admin.email
    );

    process.exit();

  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

createSuperAdmin();