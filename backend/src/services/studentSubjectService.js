const StudentSubject = require("../models/StudentSubject");
const ClassSubject = require("../models/ClassSubject");
const User = require("../models/User");
const Class = require("../models/Class");

const AppError = require("../utils/AppError");

// =====================================================
// VALIDATE STUDENT SUBJECT RELATION
// =====================================================

const validateStudentSubjectRelation = async (
    studentId,
    classSubjectId
) => {
    // ===============================================
    // FIND STUDENT
    // ===============================================

    const student = await User.findOne({
        where: {
            id: studentId,
            role: "student",
        },
    });

    if (!student) {
        throw new AppError(
            "Student not found.",
            404,
            "STUDENT_NOT_FOUND"
        );
    }

    if (!student.isActive) {
        throw new AppError(
            "Student account is inactive.",
            400,
            "STUDENT_INACTIVE"
        );
    }

    if (!student.classId) {
        throw new AppError(
            "Student is not assigned to a class.",
            400,
            "CLASS_NOT_ASSIGNED"
        );
    }

    // ===============================================
    // FIND CLASS SUBJECT
    // ===============================================

    const classSubject =
        await ClassSubject.findByPk(classSubjectId, {
            include: [
                {
                    model: Class,
                    as: "class",
                    attributes: [
                        "id",
                        "schoolId",
                        "status",
                    ],
                },
                {
                    model: User,
                    as: "teacher",
                    attributes: [
                        "id",
                        "schoolId",
                        "role",
                        "isActive",
                    ],
                },
            ],
        });

    if (!classSubject) {
        throw new AppError(
            "Class subject not found.",
            404,
            "CLASS_SUBJECT_NOT_FOUND"
        );
    }

    if (classSubject.status !== "active") {
        throw new AppError(
            "Cannot enroll a student in an inactive class subject.",
            400,
            "CLASS_SUBJECT_INACTIVE"
        );
    }

    // ===============================================
    // CLASS MUST MATCH STUDENT CLASS
    // ===============================================

    if (
        String(student.classId) !==
        String(classSubject.classId)
    ) {
        throw new AppError(
            "Student cannot be enrolled in a subject from another class.",
            400,
            "CLASS_MISMATCH"
        );
    }

    // ===============================================
    // SCHOOL SECURITY
    // ===============================================

    if (
        String(student.schoolId) !==
        String(classSubject.class.schoolId)
    ) {
        throw new AppError(
            "Student and class subject do not belong to the same school.",
            400,
            "SCHOOL_MISMATCH"
        );
    }

    // ===============================================
    // VALIDATE TEACHER
    // ===============================================

    if (
        !classSubject.teacher ||
        classSubject.teacher.role !== "teacher"
    ) {
        throw new AppError(
            "Invalid teacher assigned to this class subject.",
            400,
            "INVALID_TEACHER"
        );
    }

    if (
        String(classSubject.teacher.schoolId) !==
        String(student.schoolId)
    ) {
        throw new AppError(
            "Teacher and student do not belong to the same school.",
            400,
            "SCHOOL_MISMATCH"
        );
    }

    if (!classSubject.teacher.isActive) {
        throw new AppError(
            "Cannot enroll a student because the assigned teacher is inactive.",
            400,
            "TEACHER_INACTIVE"
        );
    }

    return {
        student,
        classSubject,
    };
};

// =====================================================
// ENROLL STUDENT
// =====================================================

const enrollStudentService = async (
    currentUser,
    studentId,
    classSubjectId
) => {
    // ===============================================
    // VALIDATE RELATION FIRST
    // ===============================================

    const {
        student,
        classSubject,
    } = await validateStudentSubjectRelation(
        studentId,
        classSubjectId
    );

    // ===============================================
    // SUPER ADMIN
    // ===============================================

    if (currentUser.role === "super_admin") {
        // Super Admin can enroll students globally.
    }

    // ===============================================
    // ADMIN
    // ===============================================

    else if (currentUser.role === "admin") {
        if (!currentUser.schoolId) {
            throw new AppError(
                "Admin is not assigned to a school.",
                400,
                "SCHOOL_NOT_ASSIGNED"
            );
        }

        if (
            String(student.schoolId) !==
            String(currentUser.schoolId)
        ) {
            throw new AppError(
                "You can only enroll students from your own school.",
                403,
                "FORBIDDEN"
            );
        }
    }

    // ===============================================
    // TEACHER
    // ===============================================

    else if (currentUser.role === "teacher") {
        if (
            String(classSubject.teacherId) !==
            String(currentUser.id)
        ) {
            throw new AppError(
                "You can only enroll students in subjects assigned to you.",
                403,
                "FORBIDDEN"
            );
        }

        if (
            String(student.schoolId) !==
            String(currentUser.schoolId)
        ) {
            throw new AppError(
                "You cannot enroll students from another school.",
                403,
                "FORBIDDEN"
            );
        }
    }

    // ===============================================
    // STUDENT / OTHER
    // ===============================================

    else {
        throw new AppError(
            "You do not have permission to enroll students.",
            403,
            "FORBIDDEN"
        );
    }

    // ===============================================
    // CHECK EXISTING ENROLLMENT
    // ===============================================

    const existingEnrollment =
        await StudentSubject.findOne({
            where: {
                studentId,
                classSubjectId,
            },
        });

    // ===============================================
    // ALREADY ACTIVE
    // ===============================================

    if (
        existingEnrollment &&
        existingEnrollment.status === "active"
    ) {
        throw new AppError(
            "Student is already enrolled in this subject.",
            409,
            "STUDENT_ALREADY_ENROLLED"
        );
    }

    // ===============================================
    // REACTIVATE ENROLLMENT
    // ===============================================

    if (
        existingEnrollment &&
        existingEnrollment.status === "inactive"
    ) {
        await existingEnrollment.update({
            status: "active",
        });

        return existingEnrollment;
    }

    // ===============================================
    // CREATE ENROLLMENT
    // ===============================================

    const enrollment =
        await StudentSubject.create({
            studentId,
            classSubjectId,
            status: "active",
        });

    return enrollment;
};

// =====================================================
// REMOVE STUDENT FROM SUBJECT
// =====================================================

const removeStudentSubjectService = async (
    currentUser,
    studentId,
    classSubjectId
) => {
    const enrollment =
        await StudentSubject.findOne({
            where: {
                studentId,
                classSubjectId,
            },
            include: [
                {
                    model: User,
                    as: "student",
                    attributes: [
                        "id",
                        "schoolId",
                        "classId",
                        "role",
                    ],
                },
                {
                    model: ClassSubject,
                    as: "classSubject",
                    attributes: [
                        "id",
                        "teacherId",
                        "classId",
                    ],
                },
            ],
        });

    if (!enrollment) {
        throw new AppError(
            "Student subject enrollment not found.",
            404,
            "ENROLLMENT_NOT_FOUND"
        );
    }

    // SUPER ADMIN
    if (currentUser.role === "super_admin") {
        // Allowed
    }

    // ADMIN
    else if (currentUser.role === "admin") {
        if (
            String(enrollment.student.schoolId) !==
            String(currentUser.schoolId)
        ) {
            throw new AppError(
                "You do not have permission to modify this enrollment.",
                403,
                "FORBIDDEN"
            );
        }
    }

    // TEACHER
    else if (currentUser.role === "teacher") {
        if (
            String(
                enrollment.classSubject.teacherId
            ) !== String(currentUser.id)
        ) {
            throw new AppError(
                "You can only modify enrollments for subjects assigned to you.",
                403,
                "FORBIDDEN"
            );
        }
        if (
            String(enrollment.student.schoolId) !==
            String(currentUser.schoolId)
        ) {
            throw new AppError(
                "You cannot modify enrollments from another school.",
                403,
                "FORBIDDEN"
            );
        }
    }

    else {
        throw new AppError(
            "You do not have permission to modify enrollments.",
            403,
            "FORBIDDEN"
        );
    }

    if (enrollment.status === "inactive") {
        throw new AppError(
            "Student is already removed from this subject.",
            400,
            "ENROLLMENT_ALREADY_INACTIVE"
        );
    }

    // Soft remove
    await enrollment.update({
        status: "inactive",
    });

    return {
        message: "Student removed from subject successfully.",
    };
};

// =====================================================
// GET STUDENT SUBJECTS
// =====================================================

const getStudentSubjectsService = async (
    currentUser,
    studentId
) => {
    // ===============================================
    // FIND STUDENT
    // ===============================================

    const student = await User.findOne({
        where: {
            id: studentId,
            role: "student",
        },
    });

    if (!student) {
        throw new AppError(
            "Student not found.",
            404,
            "STUDENT_NOT_FOUND"
        );
    }

    // ===============================================
    // PERMISSIONS
    // ===============================================

    if (currentUser.role === "super_admin") {
        // Allowed
    }

    else if (currentUser.role === "admin") {
        if (
            String(student.schoolId) !==
            String(currentUser.schoolId)
        ) {
            throw new AppError(
                "You do not have permission to view these subjects.",
                403,
                "FORBIDDEN"
            );
        }
    }

    else if (currentUser.role === "teacher") {
        const teacherEnrollment =
            await StudentSubject.findOne({
                where: {
                    studentId,
                    status: "active",
                },
                include: [
                    {
                        model: ClassSubject,
                        as: "classSubject",
                        where: {
                            teacherId: currentUser.id,
                            status: "active",
                        },
                    },
                ],
            });

        if (!teacherEnrollment) {
            throw new AppError(
                "You do not have permission to view this student's subjects.",
                403,
                "FORBIDDEN"
            );
        }
    }

    else if (currentUser.role === "student") {
        if (
            String(currentUser.id) !==
            String(studentId)
        ) {
            throw new AppError(
                "You can only view your own subjects.",
                403,
                "FORBIDDEN"
            );
        }
    }

    else {
        throw new AppError(
            "You do not have permission to view subjects.",
            403,
            "FORBIDDEN"
        );
    }

    // ===============================================
    // FETCH SUBJECTS
    // ===============================================

    const enrollments =
        await StudentSubject.findAll({
            where: {
                studentId,
                status: "active",
            },

            include: [
                 {
                model: User,
                as: "student",
                attributes: [
                    "id",
                    "firstName",
                    "lastName",
                    "email",
                ],
            },
                {
                    model: ClassSubject,
                    as: "classSubject",
                    where: {
                        status: "active",
                    },

                    include: [
                        
                        {
                            model: Class,
                            as: "class",
                            attributes: [
                                "id",
                                "name",
                                "code",
                            ],
                        },
                        {
                            model: require(
                                "../models/Subject"
                            ),
                            as: "subject",
                            attributes: [
                                "id",
                                "name",
                                "code",
                                "description",
                            ],
                        },
                        {
                            model: User,
                            as: "teacher",
                            attributes: [
                                "id",
                                "firstName",
                                "lastName",
                                "email",
                            ],
                        },
                    ],
                },
            ],

            order: [["createdAt", "DESC"]],
        });

    return enrollments;
};

module.exports = {
    enrollStudentService,
    removeStudentSubjectService,
    getStudentSubjectsService,
};