"use strict";

// =====================================================
// HARDENING
// 1) Foreign keys: RESTRICT (history kabhi cascade se na mite)
// 2) Users CHECK: school aur class zaroori
// 3) Ek ACTIVE admin per school (purana admin inactive ho to naya ban sake)
// 4) Stored tokens ko SHA-256 hash mein badalna + indexes
// =====================================================

const FOREIGN_KEYS = [
    { table: "ClassSubjects", name: "ClassSubjects_classId_fkey", column: "classId", ref: "Classes", before: "CASCADE" },
    { table: "ClassSubjects", name: "ClassSubjects_subjectId_fkey", column: "subjectId", ref: "Subjects", before: "CASCADE" },
    { table: "ClassSubjects", name: "ClassSubjects_teacherId_fkey", column: "teacherId", ref: "Users", before: "CASCADE" },
    { table: "StudentSubjects", name: "StudentSubjects_classSubjectId_fkey", column: "classSubjectId", ref: "ClassSubjects", before: "CASCADE" },
    { table: "StudentSubjects", name: "StudentSubjects_studentId_fkey", column: "studentId", ref: "Users", before: "CASCADE" },
    { table: "Classes", name: "Classes_schoolId_fkey", column: "schoolId", ref: "Schools", before: "CASCADE" },
    { table: "Subjects", name: "Subjects_schoolId_fkey", column: "schoolId", ref: "Schools", before: "CASCADE" },
    { table: "Users", name: "Users_schoolId_fkey", column: "schoolId", ref: "Schools", before: "SET NULL" },
    { table: "Schools", name: "Schools_createdBy_fkey", column: "createdBy", ref: "Users", before: "CASCADE" },
    { table: "announcements", name: "announcements_createdBy_fkey", column: "createdBy", ref: "Users", before: "CASCADE" },
];

const setForeignKey = (sequelize, transaction, fk, action) =>
    sequelize
        .query(`ALTER TABLE "${fk.table}" DROP CONSTRAINT IF EXISTS "${fk.name}"`, { transaction })
        .then(() =>
            sequelize.query(
                `ALTER TABLE "${fk.table}"
           ADD CONSTRAINT "${fk.name}"
           FOREIGN KEY ("${fk.column}") REFERENCES "${fk.ref}"(id)
           ON UPDATE CASCADE ON DELETE ${action}`,
                { transaction }
            )
        );

const TOKEN_COLUMNS = [
    "refreshToken",
    "emailVerificationToken",
    "passwordSetupToken",
    "resetPasswordToken",
];

module.exports = {
    async up(queryInterface) {
        const sequelize = queryInterface.sequelize;

        await sequelize.transaction(async (transaction) => {
            const run = (sql) => sequelize.query(sql, { transaction });

            // 1) RESTRICT
            for (const fk of FOREIGN_KEYS) {
                await setForeignKey(sequelize, transaction, fk, "RESTRICT");
            }

            // 2) CHECK constraints
            await run(`ALTER TABLE "Users" DROP CONSTRAINT IF EXISTS users_school_required`);
            await run(
                `ALTER TABLE "Users" ADD CONSTRAINT users_school_required
           CHECK (role = 'super_admin' OR "schoolId" IS NOT NULL)`
            );

            await run(`ALTER TABLE "Users" DROP CONSTRAINT IF EXISTS users_student_needs_class`);
            await run(
                `ALTER TABLE "Users" ADD CONSTRAINT users_student_needs_class
           CHECK (role <> 'student' OR "classId" IS NOT NULL)`
            );

            // 3) Ek ACTIVE admin per school
            await run(`DROP INDEX IF EXISTS users_one_admin_per_school`);
            await run(
                `CREATE UNIQUE INDEX users_one_admin_per_school
           ON "Users" ("schoolId")
          WHERE role = 'admin' AND "isActive" = true`
            );

            // 4) Token lookup indexes only.
            // Tokens are hashed by the application code (hashToken), so we must NOT
            // hash the existing values again here.
            for (const column of TOKEN_COLUMNS) {
                await run(
                    `CREATE INDEX IF NOT EXISTS users_${column.toLowerCase()}
       ON "Users" ("${column}")
      WHERE "${column}" IS NOT NULL`
                );
            }

        });
    },

    async down(queryInterface) {
        const sequelize = queryInterface.sequelize;

        await sequelize.transaction(async (transaction) => {
            const run = (sql) => sequelize.query(sql, { transaction });

            for (const column of TOKEN_COLUMNS) {
                await run(`DROP INDEX IF EXISTS users_${column.toLowerCase()}`);
            }

            await run(`DROP INDEX IF EXISTS users_one_admin_per_school`);
            await run(
                `CREATE UNIQUE INDEX users_one_admin_per_school
           ON "Users" ("schoolId") WHERE role = 'admin'`
            );

            await run(`ALTER TABLE "Users" DROP CONSTRAINT IF EXISTS users_student_needs_class`);
            await run(`ALTER TABLE "Users" DROP CONSTRAINT IF EXISTS users_school_required`);

            for (const fk of FOREIGN_KEYS) {
                await setForeignKey(sequelize, transaction, fk, fk.before);
            }

            // Tokens ki hashing wapas nahi ho sakti (one-way). Wapas jane ke liye
            // pura DB backup restore karein.
        });
    },
};