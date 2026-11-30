const User = require("./User");
const School = require("./School");
const Class = require("./Class");
const Subject = require("./Subject");
const ClassSubject = require("./ClassSubject");
const StudentSubject = require("./StudentSubject");
const Notification = require("./Notification");
const Announcement = require("./Announcement");
const DemoRequest = require("./DemoRequest");
const ContactMessage = require("./ContactMessage");
const PlatformBranding = require("./PlatformBranding");

//assesment imports 
const Assessment = require("./Assessment");
const AssessmentTarget = require("./AssessmentTarget");
const AssessmentQuestion = require("./AssessmentQuestion");
const AssessmentQuestionOption = require("./AssessmentQuestionOption");
const AssessmentAttachment = require("./AssessmentAttachment");
const ProjectGroup = require("./ProjectGroup");
const ProjectGroupMember = require("./ProjectGroupMember");
const AssessmentSubmission = require("./AssessmentSubmission");
const AssessmentAnswer = require("./AssessmentAnswer");
const SubmissionFile = require("./SubmissionFile");
const SubmissionContribution = require("./SubmissionContribution");
const AssessmentResult = require("./AssessmentResult");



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
// CLASS SUBJECT → ANNOUNCEMENTS
// =====================================================

ClassSubject.hasMany(Announcement, {
  foreignKey: "classSubjectId",
  as: "announcements",
  constraints: false,
});

Announcement.belongsTo(ClassSubject, {
  foreignKey: "classSubjectId",
  as: "classSubject",
  constraints: false,
});
// =====================================================
// USER → ANNOUNCEMENTS ADDRESSED TO THEM (INDIVIDUAL)
// =====================================================

User.hasMany(Announcement, {
  foreignKey: "targetUserId",
  as: "receivedAnnouncements",
  constraints: false,
});

Announcement.belongsTo(User, {
  foreignKey: "targetUserId",
  as: "targetUser",
  constraints: false,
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






   //      ASSESSMENT MODULE ASSOCIATIONS


// =====================================================
// SCHOOL → ASSESSMENTS
// =====================================================

School.hasMany(Assessment, {
  foreignKey: "schoolId",
  as: "assessments",
  onDelete: "RESTRICT",
});

Assessment.belongsTo(School, {
  foreignKey: "schoolId",
  as: "school",
});

// =====================================================
// CLASS SUBJECT → ASSESSMENTS
// =====================================================
//
// ClassSubject already links class + subject + teacher,
// so an assessment only needs classSubjectId.
//

ClassSubject.hasMany(Assessment, {
  foreignKey: "classSubjectId",
  as: "assessments",
  onDelete: "RESTRICT",
});

Assessment.belongsTo(ClassSubject, {
  foreignKey: "classSubjectId",
  as: "classSubject",
});

// =====================================================
// USER → CREATED ASSESSMENTS
// =====================================================

User.hasMany(Assessment, {
  foreignKey: "createdBy",
  as: "createdAssessments",
  onDelete: "RESTRICT",
});

Assessment.belongsTo(User, {
  foreignKey: "createdBy",
  as: "creator",
});

// =====================================================
// ASSESSMENT → TARGETS (students / groups)
// =====================================================

Assessment.hasMany(AssessmentTarget, {
  foreignKey: "assessmentId",
  as: "targets",
  onDelete: "CASCADE",
});

AssessmentTarget.belongsTo(Assessment, {
  foreignKey: "assessmentId",
  as: "assessment",
});

User.hasMany(AssessmentTarget, {
  foreignKey: "studentId",
  as: "assessmentTargets",
  onDelete: "CASCADE",
});

AssessmentTarget.belongsTo(User, {
  foreignKey: "studentId",
  as: "student",
});

ProjectGroup.hasMany(AssessmentTarget, {
  foreignKey: "groupId",
  as: "assessmentTargets",
  onDelete: "CASCADE",
});

AssessmentTarget.belongsTo(ProjectGroup, {
  foreignKey: "groupId",
  as: "group",
});

// =====================================================
// ASSESSMENT → QUESTIONS
// =====================================================

Assessment.hasMany(AssessmentQuestion, {
  foreignKey: "assessmentId",
  as: "questions",
  onDelete: "CASCADE",
});

AssessmentQuestion.belongsTo(Assessment, {
  foreignKey: "assessmentId",
  as: "assessment",
});

// =====================================================
// QUESTION → OPTIONS
// =====================================================

AssessmentQuestion.hasMany(AssessmentQuestionOption, {
  foreignKey: "questionId",
  as: "options",
  onDelete: "CASCADE",
});

AssessmentQuestionOption.belongsTo(AssessmentQuestion, {
  foreignKey: "questionId",
  as: "question",
});

// =====================================================
// ASSESSMENT → ATTACHMENTS
// =====================================================

Assessment.hasMany(AssessmentAttachment, {
  foreignKey: "assessmentId",
  as: "attachments",
  onDelete: "CASCADE",
});

AssessmentAttachment.belongsTo(Assessment, {
  foreignKey: "assessmentId",
  as: "assessment",
});

// Attachment that belongs to one question
AssessmentQuestion.hasMany(AssessmentAttachment, {
  foreignKey: "questionId",
  as: "attachments",
  onDelete: "CASCADE",
});

AssessmentAttachment.belongsTo(AssessmentQuestion, {
  foreignKey: "questionId",
  as: "question",
});

User.hasMany(AssessmentAttachment, {
  foreignKey: "uploadedBy",
  as: "uploadedAssessmentAttachments",
  onDelete: "RESTRICT",
});

AssessmentAttachment.belongsTo(User, {
  foreignKey: "uploadedBy",
  as: "uploader",
});

// =====================================================
// PROJECT GROUPS
// =====================================================

School.hasMany(ProjectGroup, {
  foreignKey: "schoolId",
  as: "projectGroups",
  onDelete: "RESTRICT",
});

ProjectGroup.belongsTo(School, {
  foreignKey: "schoolId",
  as: "school",
});

ClassSubject.hasMany(ProjectGroup, {
  foreignKey: "classSubjectId",
  as: "projectGroups",
  onDelete: "RESTRICT",
});

ProjectGroup.belongsTo(ClassSubject, {
  foreignKey: "classSubjectId",
  as: "classSubject",
});

User.hasMany(ProjectGroup, {
  foreignKey: "createdBy",
  as: "createdProjectGroups",
  onDelete: "RESTRICT",
});

ProjectGroup.belongsTo(User, {
  foreignKey: "createdBy",
  as: "creator",
});

User.hasMany(ProjectGroup, {
  foreignKey: "leaderId",
  as: "ledProjectGroups",
  onDelete: "SET NULL",
});

ProjectGroup.belongsTo(User, {
  foreignKey: "leaderId",
  as: "leader",
});

// =====================================================
// PROJECT GROUP → MEMBERS
// =====================================================

ProjectGroup.hasMany(ProjectGroupMember, {
  foreignKey: "groupId",
  as: "members",
  onDelete: "CASCADE",
});

ProjectGroupMember.belongsTo(ProjectGroup, {
  foreignKey: "groupId",
  as: "group",
});

User.hasMany(ProjectGroupMember, {
  foreignKey: "studentId",
  as: "groupMemberships",
  onDelete: "CASCADE",
});

ProjectGroupMember.belongsTo(User, {
  foreignKey: "studentId",
  as: "student",
});

// =====================================================
// ASSESSMENT → SUBMISSIONS
// =====================================================

School.hasMany(AssessmentSubmission, {
  foreignKey: "schoolId",
  as: "assessmentSubmissions",
  onDelete: "RESTRICT",
});

AssessmentSubmission.belongsTo(School, {
  foreignKey: "schoolId",
  as: "school",
});

Assessment.hasMany(AssessmentSubmission, {
  foreignKey: "assessmentId",
  as: "submissions",
  onDelete: "RESTRICT",
});

AssessmentSubmission.belongsTo(Assessment, {
  foreignKey: "assessmentId",
  as: "assessment",
});

User.hasMany(AssessmentSubmission, {
  foreignKey: "studentId",
  as: "assessmentSubmissions",
  onDelete: "CASCADE",
});

AssessmentSubmission.belongsTo(User, {
  foreignKey: "studentId",
  as: "student",
});

ProjectGroup.hasMany(AssessmentSubmission, {
  foreignKey: "groupId",
  as: "submissions",
  onDelete: "RESTRICT",
});

AssessmentSubmission.belongsTo(ProjectGroup, {
  foreignKey: "groupId",
  as: "group",
});

// =====================================================
// SUBMISSION → ANSWERS
// =====================================================

AssessmentSubmission.hasMany(AssessmentAnswer, {
  foreignKey: "submissionId",
  as: "answers",
  onDelete: "CASCADE",
});

AssessmentAnswer.belongsTo(AssessmentSubmission, {
  foreignKey: "submissionId",
  as: "submission",
});

// RESTRICT: a question with student answers cannot be deleted
AssessmentQuestion.hasMany(AssessmentAnswer, {
  foreignKey: "questionId",
  as: "answers",
  onDelete: "RESTRICT",
});

AssessmentAnswer.belongsTo(AssessmentQuestion, {
  foreignKey: "questionId",
  as: "question",
});

User.hasMany(AssessmentAnswer, {
  foreignKey: "gradedBy",
  as: "gradedAssessmentAnswers",
  onDelete: "SET NULL",
});

AssessmentAnswer.belongsTo(User, {
  foreignKey: "gradedBy",
  as: "grader",
});

// =====================================================
// SUBMISSION → FILES
// =====================================================

AssessmentSubmission.hasMany(SubmissionFile, {
  foreignKey: "submissionId",
  as: "files",
  onDelete: "CASCADE",
});

SubmissionFile.belongsTo(AssessmentSubmission, {
  foreignKey: "submissionId",
  as: "submission",
});

AssessmentQuestion.hasMany(SubmissionFile, {
  foreignKey: "questionId",
  as: "submissionFiles",
  onDelete: "SET NULL",
});

SubmissionFile.belongsTo(AssessmentQuestion, {
  foreignKey: "questionId",
  as: "question",
});

User.hasMany(SubmissionFile, {
  foreignKey: "uploadedBy",
  as: "uploadedSubmissionFiles",
  onDelete: "RESTRICT",
});

SubmissionFile.belongsTo(User, {
  foreignKey: "uploadedBy",
  as: "uploader",
});

// =====================================================
// SUBMISSION → CONTRIBUTIONS (group projects)
// =====================================================

AssessmentSubmission.hasMany(SubmissionContribution, {
  foreignKey: "submissionId",
  as: "contributions",
  onDelete: "CASCADE",
});

SubmissionContribution.belongsTo(AssessmentSubmission, {
  foreignKey: "submissionId",
  as: "submission",
});

User.hasMany(SubmissionContribution, {
  foreignKey: "studentId",
  as: "submissionContributions",
  onDelete: "CASCADE",
});

SubmissionContribution.belongsTo(User, {
  foreignKey: "studentId",
  as: "student",
});

User.hasMany(SubmissionContribution, {
  foreignKey: "declaredBy",
  as: "declaredContributions",
  onDelete: "RESTRICT",
});

SubmissionContribution.belongsTo(User, {
  foreignKey: "declaredBy",
  as: "declarer",
});

// =====================================================
// RESULTS
// =====================================================

School.hasMany(AssessmentResult, {
  foreignKey: "schoolId",
  as: "assessmentResults",
  onDelete: "RESTRICT",
});

AssessmentResult.belongsTo(School, {
  foreignKey: "schoolId",
  as: "school",
});

Assessment.hasMany(AssessmentResult, {
  foreignKey: "assessmentId",
  as: "results",
  onDelete: "RESTRICT",
});

AssessmentResult.belongsTo(Assessment, {
  foreignKey: "assessmentId",
  as: "assessment",
});

AssessmentSubmission.hasMany(AssessmentResult, {
  foreignKey: "submissionId",
  as: "results",
  onDelete: "CASCADE",
});

AssessmentResult.belongsTo(AssessmentSubmission, {
  foreignKey: "submissionId",
  as: "submission",
});

User.hasMany(AssessmentResult, {
  foreignKey: "studentId",
  as: "assessmentResults",
  onDelete: "CASCADE",
});

AssessmentResult.belongsTo(User, {
  foreignKey: "studentId",
  as: "student",
});

User.hasMany(AssessmentResult, {
  foreignKey: "gradedBy",
  as: "gradedAssessmentResults",
  onDelete: "SET NULL",
});

AssessmentResult.belongsTo(User, {
  foreignKey: "gradedBy",
  as: "grader",
});

User.hasMany(AssessmentResult, {
  foreignKey: "releasedBy",
  as: "releasedAssessmentResults",
  onDelete: "SET NULL",
});

AssessmentResult.belongsTo(User, {
  foreignKey: "releasedBy",
  as: "releaser",
});







// =====================================================
// EXPORT MODELS
// =====================================================

module.exports = {
  User,
  School,
  PlatformBranding,
  Class,
  Subject,
  ClassSubject,
  StudentSubject,
  Notification,
  Announcement,
  DemoRequest,
  ContactMessage,
  // assessment exports 
  Assessment,
  AssessmentTarget,
  AssessmentQuestion,
  AssessmentQuestionOption,
  AssessmentAttachment,
  ProjectGroup,
  ProjectGroupMember,
  AssessmentSubmission,
  AssessmentAnswer,
  SubmissionFile,
  SubmissionContribution,
  AssessmentResult
  
};

