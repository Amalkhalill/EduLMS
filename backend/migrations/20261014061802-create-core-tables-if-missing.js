"use strict";

// =====================================================
// BASELINE: 10 core tables (only if they do not exist)
// =====================================================
// Existing database  -> "Users" already exists -> nothing runs.
// Fresh database     -> everything is created in ONE transaction.
//
// NOT included on purpose (they have their own migrations):
// ProjectGroups, ProjectGroupMembers, Assessments*, Submission*,
// PlatformBrandings.
// =====================================================

const TYPES = [
  `CREATE TYPE "enum_Users_role" AS ENUM ('super_admin', 'admin', 'teacher', 'student')`,
  `CREATE TYPE "enum_Users_themePreference" AS ENUM ('light', 'dark')`,
  `CREATE TYPE "enum_Schools_status" AS ENUM ('pending', 'active', 'inactive')`,
  `CREATE TYPE "enum_Schools_themeMode" AS ENUM ('light', 'dark')`,
  `CREATE TYPE "enum_Classes_status" AS ENUM ('active', 'inactive')`,
  `CREATE TYPE "enum_Subjects_status" AS ENUM ('active', 'inactive')`,
  `CREATE TYPE "enum_ClassSubjects_status" AS ENUM ('active', 'inactive')`,
  `CREATE TYPE "enum_StudentSubjects_status" AS ENUM ('active', 'inactive')`,
  `CREATE TYPE "enum_announcements_audience" AS ENUM ('EVERYONE', 'STUDENTS', 'ADMIN', 'TEACHERS', 'INDIVIDUAL', 'CLASS', 'SUBJECT')`,
  `CREATE TYPE "enum_announcements_priority" AS ENUM ('HIGH', 'MEDIUM', 'LOW')`,
  `CREATE TYPE "enum_announcements_status" AS ENUM ('DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED')`,
];

const TABLES = [
  `CREATE TABLE "Schools" (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(255),
    address character varying(255),
    status "enum_Schools_status" DEFAULT 'pending' NOT NULL,
    "createdBy" uuid NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "logoUrl" character varying(255),
    "primaryColor" character varying(7) DEFAULT '#2563EB' NOT NULL,
    "secondaryColor" character varying(7) DEFAULT '#0F172A' NOT NULL,
    "themeMode" "enum_Schools_themeMode" DEFAULT 'light' NOT NULL,
    "faviconUrl" character varying(255),
    CONSTRAINT "Schools_pkey" PRIMARY KEY (id),
    CONSTRAINT "Schools_code_key" UNIQUE (code),
    CONSTRAINT "Schools_email_key" UNIQUE (email)
  )`,

  `CREATE TABLE "Users" (
    id uuid NOT NULL,
    "firstName" character varying(255) NOT NULL,
    "lastName" character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(255),
    address character varying(255),
    password character varying(255),
    role "enum_Users_role" DEFAULT 'student' NOT NULL,
    "schoolId" uuid,
    "classId" uuid,
    "isActive" boolean DEFAULT true NOT NULL,
    "isVerified" boolean DEFAULT false NOT NULL,
    "emailVerificationToken" character varying(255),
    "emailVerificationExpiry" timestamp with time zone,
    "lastVerificationEmailSent" timestamp with time zone,
    "passwordSetupToken" text,
    "passwordSetupExpiry" timestamp with time zone,
    "refreshToken" text,
    "resetPasswordToken" text,
    "resetPasswordExpiry" timestamp with time zone,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "themePreference" "enum_Users_themePreference" DEFAULT 'light' NOT NULL,
    CONSTRAINT "Users_pkey" PRIMARY KEY (id),
    CONSTRAINT "Users_email_key" UNIQUE (email)
  )`,

  `CREATE TABLE "Classes" (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(255) NOT NULL,
    "schoolId" uuid NOT NULL,
    "teacherId" uuid,
    status "enum_Classes_status" DEFAULT 'active' NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    CONSTRAINT "Classes_pkey" PRIMARY KEY (id)
  )`,

  `CREATE TABLE "Subjects" (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(255) NOT NULL,
    description text,
    "schoolId" uuid NOT NULL,
    status "enum_Subjects_status" DEFAULT 'active' NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    CONSTRAINT "Subjects_pkey" PRIMARY KEY (id)
  )`,

  `CREATE TABLE "ClassSubjects" (
    id uuid NOT NULL,
    "classId" uuid NOT NULL,
    "subjectId" uuid NOT NULL,
    "teacherId" uuid NOT NULL,
    status "enum_ClassSubjects_status" DEFAULT 'active' NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    CONSTRAINT "ClassSubjects_pkey" PRIMARY KEY (id)
  )`,

  `CREATE TABLE "StudentSubjects" (
    id uuid NOT NULL,
    "studentId" uuid NOT NULL,
    "classSubjectId" uuid NOT NULL,
    status "enum_StudentSubjects_status" DEFAULT 'active' NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    CONSTRAINT "StudentSubjects_pkey" PRIMARY KEY (id)
  )`,

  `CREATE TABLE "Notifications" (
    id uuid NOT NULL,
    "userId" uuid NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    "isRead" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    type character varying(255) NOT NULL,
    "entityId" uuid,
    "entityType" character varying(255),
    CONSTRAINT "Notifications_pkey" PRIMARY KEY (id)
  )`,

  `CREATE TABLE announcements (
    id uuid NOT NULL,
    "schoolId" uuid,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    audience "enum_announcements_audience" DEFAULT 'EVERYONE' NOT NULL,
    "classId" uuid,
    priority "enum_announcements_priority" DEFAULT 'MEDIUM' NOT NULL,
    status "enum_announcements_status" DEFAULT 'DRAFT' NOT NULL,
    "publishAt" timestamp with time zone,
    "createdBy" uuid NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "targetUserId" uuid,
    "classSubjectId" uuid,
    "publishedAt" timestamp with time zone,
    CONSTRAINT announcements_pkey PRIMARY KEY (id)
  )`,

  `CREATE TABLE "ContactMessages" (
    id uuid NOT NULL,
    "fullName" character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(255),
    "schoolName" character varying(255),
    subject character varying(255) NOT NULL,
    message text NOT NULL,
    status character varying(255) DEFAULT 'pending' NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    CONSTRAINT "ContactMessages_pkey" PRIMARY KEY (id)
  )`,

  `CREATE TABLE "DemoRequests" (
    id uuid NOT NULL,
    "fullName" character varying(255) NOT NULL,
    designation character varying(255) NOT NULL,
    "instituteName" character varying(255) NOT NULL,
    "schoolSetup" character varying(255) NOT NULL,
    "numberOfSchools" integer NOT NULL,
    "numberOfStudents" integer NOT NULL,
    city character varying(255) NOT NULL,
    country character varying(255) NOT NULL,
    phone character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    website character varying(255),
    status character varying(255) DEFAULT 'pending' NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    CONSTRAINT "DemoRequests_pkey" PRIMARY KEY (id)
  )`,
];

const INDEXES = [
  `CREATE UNIQUE INDEX classes_school_id_code ON "Classes" USING btree ("schoolId", code)`,
  `CREATE INDEX classes_school_id ON "Classes" USING btree ("schoolId")`,
  `CREATE INDEX classes_teacher_id ON "Classes" USING btree ("teacherId")`,

  `CREATE UNIQUE INDEX subjects_school_id_code ON "Subjects" USING btree ("schoolId", code)`,
  `CREATE INDEX subjects_school_id ON "Subjects" USING btree ("schoolId")`,
  `CREATE INDEX subjects_status ON "Subjects" USING btree (status)`,

  `CREATE UNIQUE INDEX class_subjects_class_id_subject_id ON "ClassSubjects" USING btree ("classId", "subjectId")`,
  `CREATE INDEX class_subjects_status ON "ClassSubjects" USING btree (status)`,
  `CREATE INDEX class_subjects_subject_id ON "ClassSubjects" USING btree ("subjectId")`,
  `CREATE INDEX class_subjects_teacher_id ON "ClassSubjects" USING btree ("teacherId")`,

  `CREATE UNIQUE INDEX student_subjects_student_id_class_subject_id ON "StudentSubjects" USING btree ("studentId", "classSubjectId")`,
  `CREATE INDEX student_subjects_class_subject_id ON "StudentSubjects" USING btree ("classSubjectId")`,
  `CREATE INDEX student_subjects_status ON "StudentSubjects" USING btree (status)`,
  `CREATE INDEX student_subjects_student_id ON "StudentSubjects" USING btree ("studentId")`,

  `CREATE INDEX notifications_entity_type_entity_id ON "Notifications" USING btree ("entityType", "entityId")`,
  `CREATE INDEX notifications_is_read ON "Notifications" USING btree ("isRead")`,
  `CREATE INDEX notifications_type ON "Notifications" USING btree (type)`,
  `CREATE INDEX notifications_user_id ON "Notifications" USING btree ("userId")`,
  `CREATE INDEX notifications_user_id_is_read ON "Notifications" USING btree ("userId", "isRead")`,
];

// Foreign keys are added LAST because Schools and Users point to each other.
const FOREIGN_KEYS = [
  `ALTER TABLE "Schools" ADD CONSTRAINT "Schools_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "Users"(id) ON UPDATE CASCADE ON DELETE CASCADE`,

  `ALTER TABLE "Users" ADD CONSTRAINT "Users_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "Schools"(id) ON UPDATE CASCADE ON DELETE SET NULL`,
  `ALTER TABLE "Users" ADD CONSTRAINT "Users_classId_fkey" FOREIGN KEY ("classId") REFERENCES "Classes"(id) ON UPDATE CASCADE ON DELETE SET NULL`,

  `ALTER TABLE "Classes" ADD CONSTRAINT "Classes_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "Schools"(id) ON UPDATE CASCADE ON DELETE CASCADE`,
  `ALTER TABLE "Classes" ADD CONSTRAINT "Classes_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Users"(id) ON UPDATE CASCADE ON DELETE SET NULL`,

  `ALTER TABLE "Subjects" ADD CONSTRAINT "Subjects_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "Schools"(id) ON UPDATE CASCADE ON DELETE CASCADE`,

  `ALTER TABLE "ClassSubjects" ADD CONSTRAINT "ClassSubjects_classId_fkey" FOREIGN KEY ("classId") REFERENCES "Classes"(id) ON UPDATE CASCADE ON DELETE CASCADE`,
  `ALTER TABLE "ClassSubjects" ADD CONSTRAINT "ClassSubjects_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subjects"(id) ON UPDATE CASCADE ON DELETE CASCADE`,
  `ALTER TABLE "ClassSubjects" ADD CONSTRAINT "ClassSubjects_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Users"(id) ON UPDATE CASCADE ON DELETE CASCADE`,

  `ALTER TABLE "StudentSubjects" ADD CONSTRAINT "StudentSubjects_classSubjectId_fkey" FOREIGN KEY ("classSubjectId") REFERENCES "ClassSubjects"(id) ON UPDATE CASCADE ON DELETE CASCADE`,
  `ALTER TABLE "StudentSubjects" ADD CONSTRAINT "StudentSubjects_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Users"(id) ON UPDATE CASCADE ON DELETE CASCADE`,

  `ALTER TABLE "Notifications" ADD CONSTRAINT "Notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"(id) ON UPDATE CASCADE ON DELETE CASCADE`,

  `ALTER TABLE announcements ADD CONSTRAINT "announcements_classId_fkey" FOREIGN KEY ("classId") REFERENCES "Classes"(id) ON UPDATE CASCADE ON DELETE SET NULL`,
  `ALTER TABLE announcements ADD CONSTRAINT "announcements_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "Users"(id) ON UPDATE CASCADE ON DELETE CASCADE`,
  `ALTER TABLE announcements ADD CONSTRAINT "announcements_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "Schools"(id) ON UPDATE CASCADE ON DELETE SET NULL`,
];

module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;

    // Guard: an existing database already has this table.
    const [rows] = await sequelize.query(
      `SELECT to_regclass('public."Users"') AS "usersTable"`
    );

    if (rows[0] && rows[0].usersTable) {
      console.log(
        "[BASELINE] Core tables already exist. Nothing was changed."
      );
      return;
    }

    await sequelize.transaction(async (transaction) => {
      const statements = [
        ...TYPES,
        ...TABLES,
        ...INDEXES,
        ...FOREIGN_KEYS,
      ];

      for (const statement of statements) {
        await sequelize.query(statement, { transaction });
      }
    });

    console.log("[BASELINE] Core tables created.");
  },

  async down() {
    // Dropping the core tables would delete real data.
    throw new Error(
      "This baseline migration is irreversible on purpose. Restore from a backup instead."
    );
  },
};