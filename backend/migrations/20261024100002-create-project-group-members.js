"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("ProjectGroupMembers", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
      },

      groupId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "ProjectGroups", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      studentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      role: {
        type: Sequelize.ENUM("leader", "member"),
        allowNull: false,
        defaultValue: "member",
      },

      status: {
        type: Sequelize.ENUM("active", "removed"),
        allowNull: false,
        defaultValue: "active",
      },

      joinedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },

      removedAt: {
        type: Sequelize.DATE,
        allowNull: true,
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
      "ProjectGroupMembers",
      ["groupId", "studentId"],
      {
        unique: true,
        name: "project_group_members_group_student_unique",
      }
    );
    await queryInterface.addIndex("ProjectGroupMembers", ["groupId"], {
      name: "project_group_members_group_id",
    });
    await queryInterface.addIndex("ProjectGroupMembers", ["studentId"], {
      name: "project_group_members_student_id",
    });
    await queryInterface.addIndex("ProjectGroupMembers", ["status"], {
      name: "project_group_members_status",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("ProjectGroupMembers");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_ProjectGroupMembers_role";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_ProjectGroupMembers_status";'
    );
  },
};