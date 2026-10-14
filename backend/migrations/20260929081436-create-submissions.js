"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("Submissions", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      assignmentId: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      studentId: {
        type: Sequelize.UUID,
        allowNull: false,
      },

      content: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM("submitted", "graded"),
        allowNull: false,
        defaultValue: "submitted",
      },

      submittedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex(
      "Submissions",
      ["assignmentId", "studentId"],
      {
        unique: true,
        name: "submissions_assignment_student_unique",
      }
    );

    await queryInterface.addIndex("Submissions", ["assignmentId"]);

    await queryInterface.addIndex("Submissions", ["studentId"]);

    await queryInterface.addIndex("Submissions", ["status"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("Submissions");
  },
};