const User = require("./User");
const School = require("./School");
const Class = require("./Class");
const Subject = require("./Subject");
const ClassSubject = require("./ClassSubject");
const StudentSubject = require("./StudentSubject");
const Assignment = require("./Assignment")
const AssignmentAttachment = require("./AssignmentAttachment");
const Notification = require("./Notification");
const Announcement= require("./Announcement");
const Submission =require("./submission")
const DemoRequest = require("./DemoRequest");
const SubmissionAttachment = require("./SubmissionAttachment");
const ContactMessage = require("./ContactMessage");

// =====================================================
// SCHOOL → USERS
// =====================================================

School.hasMany(User, {
  foreignKey: "schoolId",
  as: "users",
});

User.belongsTo(School, {
  foreignKey: "schoolId",
  as: "school",
});

// =====================================================
// SCHOOL → CLASSES
// =====================================================

School.hasMany(Class, {
  foreignKey: "schoolId",
  as: "classes",
});

Class.belongsTo(School, {
  foreignKey: "schoolId",
  as: "school",
});

// =====================================================
// SCHOOL → CREATED BY USER
// =====================================================

User.hasMany(School, {
  foreignKey: "createdBy",
  as: "createdSchools",
});

School.belongsTo(User, {
  foreignKey: "createdBy",
  as: "creator",
});

// =====================================================
// TEACHER → MANY CLASSES
// =====================================================


User.hasMany(Class, {
  foreignKey: "teacherId",
  as: "teachingClasses",
});

Class.belongsTo(User, {
  foreignKey: "teacherId",
  as: "teacher",
});

// =====================================================
// CLASS → MANY STUDENTS
// =====================================================
//
// One class can contain many students.
//

Class.hasMany(User, {
  foreignKey: "classId",
  as: "students",
});

User.belongsTo(Class, {
  foreignKey: "classId",
  as: "class",
});



// =========================
// SCHOOL ↔ SUBJECT
// =========================
School.hasMany(Subject, {
  foreignKey: "schoolId",
  as: "subjects",
});

Subject.belongsTo(School, {
  foreignKey: "schoolId",
  as: "school",
});


// =====================================================
// CLASS → CLASS SUBJECTS
// =====================================================

Class.hasMany(ClassSubject, {
  foreignKey: "classId",
  as: "classSubjects",
});

ClassSubject.belongsTo(Class, {
  foreignKey: "classId",
  as: "class",
});

// =====================================================
// SUBJECT → CLASS SUBJECTS
// =====================================================

Subject.hasMany(ClassSubject, {
  foreignKey: "subjectId",
  as: "classSubjects",
});

ClassSubject.belongsTo(Subject, {
  foreignKey: "subjectId",
  as: "subject",
});

// =====================================================
// TEACHER → CLASS SUBJECTS
// =====================================================

User.hasMany(ClassSubject, {
  foreignKey: "teacherId",
  as: "teachingSubjects",
});

ClassSubject.belongsTo(User, {
  foreignKey: "teacherId",
  as: "teacher",
});

// =====================================================
// STUDENT → STUDENT SUBJECTS
// =====================================================

User.hasMany(StudentSubject, {
  foreignKey: "studentId",
  as: "studentSubjects",
});

StudentSubject.belongsTo(User, {
  foreignKey: "studentId",
  as: "student",
});

// =====================================================
// CLASS SUBJECT → STUDENT SUBJECTS
// =====================================================

ClassSubject.hasMany(StudentSubject, {
  foreignKey: "classSubjectId",
  as: "studentSubjects",
});

StudentSubject.belongsTo(ClassSubject, {
  foreignKey: "classSubjectId",
  as: "classSubject",
});



// =====================================================
// CLASS SUBJECT → ASSIGNMENTS
// =====================================================

ClassSubject.hasMany(Assignment, {
  foreignKey: "classSubjectId",
  as: "assignments",
});

Assignment.belongsTo(ClassSubject, {
  foreignKey: "classSubjectId",
  as: "classSubject",
});

// =====================================================
// ASSIGNMENT → ATTACHMENTS
// =====================================================

Assignment.hasMany(AssignmentAttachment, {
  foreignKey: "assignmentId",
  as: "attachments",
});

AssignmentAttachment.belongsTo(Assignment, {
  foreignKey: "assignmentId",
  as: "assignment",
});




// =====================================================
//      User → Notifications
// =====================================================
User.hasMany(Notification, {
  foreignKey: "userId",
  as: "notifications",
});

Notification.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});



// =====================================================
// SCHOOL → ANNOUNCEMENTS
// =====================================================

School.hasMany(Announcement, {
  foreignKey: "schoolId",
  as: "announcements",
});

Announcement.belongsTo(School, {
  foreignKey: "schoolId",
  as: "school",
});

// =====================================================
// USER → CREATED ANNOUNCEMENTS
// =====================================================

User.hasMany(Announcement, {
  foreignKey: "createdBy",
  as: "createdAnnouncements",
});

Announcement.belongsTo(User, {
  foreignKey: "createdBy",
  as: "creator",
});

// =====================================================
// CLASS → ANNOUNCEMENTS
// =====================================================

Class.hasMany(Announcement, {
  foreignKey: "classId",
  as: "announcements",
});

Announcement.belongsTo(Class, {
  foreignKey: "classId",
  as: "class",
});




// =====================================================
// ASSIGNMENT → SUBMISSIONS
// =====================================================

Assignment.hasMany(Submission, {
  foreignKey: "assignmentId",
  as: "submissions",
});

Submission.belongsTo(Assignment, {
  foreignKey: "assignmentId",
  as: "assignment",
});

// =====================================================
// USER → SUBMISSIONS
// =====================================================

User.hasMany(Submission, {
  foreignKey: "studentId",
  as: "submissions",
});

Submission.belongsTo(User, {
  foreignKey: "studentId",
  as: "student",
});

// =====================================================
// SUBMISSION → ATTACHMENTS
// =====================================================

Submission.hasMany(SubmissionAttachment, {
  foreignKey: "submissionId",
  as: "attachments",
});

SubmissionAttachment.belongsTo(Submission, {
  foreignKey: "submissionId",
  as: "submission",
});

// =====================================================
// EXPORT MODELS
// =====================================================

module.exports = {
  User,
  School,
  Class,
  Subject,
  ClassSubject,
  StudentSubject,
  Assignment,
  AssignmentAttachment,
  Submission,
  SubmissionAttachment,
  Notification,
  Announcement,
  DemoRequest,
  ContactMessage,
};

