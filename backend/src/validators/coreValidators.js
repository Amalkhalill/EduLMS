const { Validator } = require("./validationHelpers");

const NAME = { min: 1, max: 100 };

// ---------------- USERS ----------------

const createUserSchema = (body) => {
  const v = new Validator(body);

  v.string("firstName", { required: true, ...NAME });
  v.string("lastName", { required: true, ...NAME });
  v.email("email", { required: true });
  v.phone("phone");
  v.string("address", { nullable: true, min: 1, max: 255 });
  v.enumOf("role", ["admin", "teacher", "student"], { required: true });
  v.string("schoolCode", { min: 1, max: 50 });
  v.uuid("classId");

  return v.done();
};

const updateUserSchema = (body) => {
  const v = new Validator(body);

  v.string("firstName", NAME);
  v.string("lastName", NAME);
  v.email("email");
  v.phone("phone");
  v.string("address", { nullable: true, min: 1, max: 255 });
  v.uuid("classId");
  // role is only read so the service can reject a role change clearly
  v.enumOf("role", ["super_admin", "admin", "teacher", "student"]);

  return v.done();
};

const teacherIdSchema = (body) => {
  const v = new Validator(body);
  v.uuid("teacherId", { required: true });
  return v.done();
};

// ---------------- SCHOOLS ----------------

const createSchoolSchema = (body) => {
  const v = new Validator(body);

  v.string("name", { required: true, min: 2, max: 150 });
  v.email("email", { required: true });
  v.phone("phone");
  v.string("address", { nullable: true, min: 1, max: 255 });

  return v.done();
};

const updateSchoolSchema = (body) => {
  const v = new Validator(body);

  v.string("name", { min: 2, max: 150 });
  v.email("email");
  v.phone("phone");
  v.string("address", { nullable: true, min: 1, max: 255 });
  v.enumOf("status", ["pending", "active", "inactive"]);

  return v.done();
};

// ---------------- CLASSES ----------------

const createClassSchema = (body) => {
  const v = new Validator(body);

  v.string("name", { required: true, ...NAME });
  v.string("code", { required: true, ...NAME });
  v.uuid("schoolId");

  return v.done();
};

const updateClassSchema = (body) => {
  const v = new Validator(body);

  v.string("name", NAME);
  v.string("code", NAME);

  return v.done();
};

// ---------------- SUBJECTS ----------------

const createSubjectSchema = (body) => {
  const v = new Validator(body);

  v.string("name", { required: true, ...NAME });
  v.string("code", { required: true, min: 1, max: 50 });
  v.string("description", { nullable: true, min: 1, max: 1000 });
  v.uuid("schoolId");

  return v.done();
};

const updateSubjectSchema = (body) => {
  const v = new Validator(body);

  v.string("name", NAME);
  v.string("code", { min: 1, max: 50 });
  v.string("description", { nullable: true, min: 1, max: 1000 });

  return v.done();
};

// ---------------- CLASS SUBJECTS ----------------

const createClassSubjectSchema = (body) => {
  const v = new Validator(body);

  v.uuid("classId", { required: true });
  v.uuid("subjectId", { required: true });
  v.uuid("teacherId", { required: true });
  v.boolean("autoEnrollStudents");

  return v.done();
};

// ---------------- STUDENT SUBJECTS ----------------

const enrollStudentSchema = (body) => {
  const v = new Validator(body);

  v.uuid("studentId", { required: true });
  v.uuid("classSubjectId", { required: true });

  return v.done();
};

const bulkEnrollSchema = (body) => {
  const v = new Validator(body);

  v.uuid("classSubjectId", { required: true });
  v.uuidArray("studentIds", { min: 0, max: 1000 });

  return v.done();
};

module.exports = {
  createUserSchema,
  updateUserSchema,
  teacherIdSchema,
  createSchoolSchema,
  updateSchoolSchema,
  createClassSchema,
  updateClassSchema,
  createSubjectSchema,
  updateSubjectSchema,
  createClassSubjectSchema,
  enrollStudentSchema,
  bulkEnrollSchema,
};