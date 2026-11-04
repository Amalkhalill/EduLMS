"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("AssessmentTargets", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },

      assessmentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Assessments", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      targetType: {
        type: Sequelize.ENUM("student", "group"),
        allowNull: false,
      },

      studentId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      groupId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "ProjectGroups", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
    });

    await queryInterface.addIndex(
      "AssessmentTargets",
      ["assessmentId", "studentId"],
      {
        unique: true,
        name: "assessment_targets_assessment_student_unique",
      }
    );
    await queryInterface.addIndex(
      "AssessmentTargets",
      ["assessmentId", "groupId"],
      {
        unique: true,
        name: "assessment_targets_assessment_group_unique",
      }
    );
    await queryInterface.addIndex("AssessmentTargets", ["assessmentId"], {
      name: "assessment_targets_assessment_id",
    });
    await queryInterface.addIndex("AssessmentTargets", ["studentId"], {
      name: "assessment_targets_student_id",
    });
    await queryInterface.addIndex("AssessmentTargets", ["groupId"], {
      name: "assessment_targets_group_id",
    });

    // Database also enforces: exactly one of student / group
    await queryInterface.sequelize.query(`
      ALTER TABLE "AssessmentTargets"
      ADD CONSTRAINT "assessment_targets_exactly_one_target"
      CHECK (
        ("targetType" = 'student' AND "studentId" IS NOT NULL AND "groupId" IS NULL)
        OR
        ("targetType" = 'group' AND "groupId" IS NOT NULL AND "studentId" IS NULL)
      );
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("AssessmentTargets");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_AssessmentTargets_targetType";'
    );
  },
};