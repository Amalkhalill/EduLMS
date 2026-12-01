"use strict";

// =====================================================
// USERS: indexes + data safety constraints
// =====================================================
// 1) emails are trimmed + lowercased (once)
// 2) indexes for the columns that every school-scoped
//    query filters on
// 3) one admin per school (database level)
// 4) email unique ignoring upper/lower case
//
// Everything runs in ONE transaction. If any index fails
// (for example duplicate data), nothing is changed.
// =====================================================

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;

    await sequelize.transaction(async (transaction) => {
      // 1) Make stored emails consistent
      await sequelize.query(
        `UPDATE "Users"
            SET email = lower(btrim(email))
          WHERE email <> lower(btrim(email))`,
        { transaction }
      );

      // 2) Speed
      await sequelize.query(
        `CREATE INDEX IF NOT EXISTS users_school_id
           ON "Users" ("schoolId")`,
        { transaction }
      );

      await sequelize.query(
        `CREATE INDEX IF NOT EXISTS users_class_id
           ON "Users" ("classId")`,
        { transaction }
      );

      await sequelize.query(
        `CREATE INDEX IF NOT EXISTS users_school_id_role
           ON "Users" ("schoolId", role)`,
        { transaction }
      );

      // 3) One admin per school
      await sequelize.query(
        `CREATE UNIQUE INDEX IF NOT EXISTS users_one_admin_per_school
           ON "Users" ("schoolId")
          WHERE role = 'admin'`,
        { transaction }
      );

      // 4) Case-insensitive unique email
      await sequelize.query(
        `CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique
           ON "Users" (lower(email))`,
        { transaction }
      );
    });
  },

  async down(queryInterface) {
    const sequelize = queryInterface.sequelize;

    await sequelize.query(`DROP INDEX IF EXISTS users_email_lower_unique`);
    await sequelize.query(`DROP INDEX IF EXISTS users_one_admin_per_school`);
    await sequelize.query(`DROP INDEX IF EXISTS users_school_id_role`);
    await sequelize.query(`DROP INDEX IF EXISTS users_class_id`);
    await sequelize.query(`DROP INDEX IF EXISTS users_school_id`);
  },
};