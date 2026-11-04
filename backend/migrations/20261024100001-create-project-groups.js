"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("ProjectGroups", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },

      schoolId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Schools", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      classSubjectId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "ClassSubjects", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      leaderId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      createdBy: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      status: {
        type: Sequelize.ENUM("active", "inactive"),
        allowNull: false,
        defaultValue: "active",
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
      "ProjectGroups",
      ["classSubjectId", "name"],
      {
        unique: true,
        name: "project_groups_class_subject_name_unique",
      }
    );
    await queryInterface.addIndex("ProjectGroups", ["schoolId"], {
      name: "project_groups_school_id",
    });
    await queryInterface.addIndex("ProjectGroups", ["classSubjectId"], {
      name: "project_groups_class_subject_id",
    });
    await queryInterface.addIndex("ProjectGroups", ["leaderId"], {
      name: "project_groups_leader_id",
    });
    await queryInterface.addIndex("ProjectGroups", ["createdBy"], {
      name: "project_groups_created_by",
    });
    await queryInterface.addIndex("ProjectGroups", ["status"], {
      name: "project_groups_status",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("ProjectGroups");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_ProjectGroups_status";'
    );
  },
};