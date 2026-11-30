// =====================================================
// TEACHER ACCESS
// =====================================================
// Ek teacher ko kya kya nazar aa sakta hai (sirf ACTIVE):
//  - homeroomClassIds : jin classes ka wo Class Teacher hai (Class.teacherId)
//  - subjectClassIds  : jin classes mein wo koi subject parhata hai
//  - viewClassIds     : dono ka union (class + students dekhne ke liye)
//  - classSubjectIds  : uske apne ClassSubjects (subject access sirf yahan se)
//
// Class Teacher hona subject access NAHI deta.
// =====================================================

const { Class, ClassSubject } = require("../models");

const empty = () => ({
  homeroomClassIds: [],
  subjectClassIds: [],
  viewClassIds: [],
  classSubjectIds: [],
});

const getTeacherAccess = async (user) => {
  if (!user || user.role !== "teacher" || !user.schoolId) {
    return empty();
  }

  const [homeroomRows, subjectRows] = await Promise.all([
    Class.findAll({
      where: {
        teacherId: user.id,
        schoolId: user.schoolId,
        status: "active",
      },
      attributes: ["id"],
    }),

    ClassSubject.findAll({
      where: { teacherId: user.id, status: "active" },
      attributes: ["id", "classId"],
      include: [
        {
          model: Class,
          as: "class",
          attributes: [],
          required: true,
          where: { schoolId: user.schoolId, status: "active" },
        },
      ],
    }),
  ]);

  const homeroomClassIds = homeroomRows.map((row) => row.id);

  const subjectClassIds = [
    ...new Set(subjectRows.map((row) => row.classId)),
  ];

  const viewClassIds = [
    ...new Set([...homeroomClassIds, ...subjectClassIds]),
  ];

  const classSubjectIds = subjectRows.map((row) => row.id);

  return {
    homeroomClassIds,
    subjectClassIds,
    viewClassIds,
    classSubjectIds,
  };
};

module.exports = { getTeacherAccess };