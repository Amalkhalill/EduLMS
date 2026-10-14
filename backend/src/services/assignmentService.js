const { Op } = require("sequelize");

const {
    Assignment,
    AssignmentAttachment,
    ClassSubject,
    Class,
    Subject,
    User,
    StudentSubject,
} = require("../models");
const {
    createAssignmentNotificationsService,
} = require("./notificationService");

const AppError = require("../utils/AppError");

// =====================================================
// CREATE ASSIGNMENT
// =====================================================
const createAssignmentService = async (
    data,
    currentUser,
    files = []
) => {
    const {
        title,
        description,
        classSubjectId,
        dueDate,
        totalMarks,
    } = data;

    // ---------------------------------------------------
    // 1. Required fields
    // ---------------------------------------------------

    if (
        !title ||
        !classSubjectId ||
        !dueDate ||
        totalMarks === undefined
    ) {
        throw new AppError(
            "Title, classSubjectId, dueDate and totalMarks are required",
            400
        );
    }

    // ---------------------------------------------------
    // 2. Find ClassSubject
    // ---------------------------------------------------

    const classSubject = await ClassSubject.findByPk(
        classSubjectId,
        {
            include: [
                {
                    model: Class,
                    as: "class",
                },
                {
                    model: Subject,
                    as: "subject",
                },
                {
                    model: User,
                    as: "teacher",
                },
            ],
        }
    );

    if (!classSubject) {
        throw new AppError(
            "Class subject not found",
            404
        );
    }

    // ---------------------------------------------------
    // 3. ClassSubject must be active
    // ---------------------------------------------------

    if (classSubject.status !== "active") {
        throw new AppError(
            "Cannot create assignment for an inactive class subject",
            400
        );
    }

    // ---------------------------------------------------
    // 4. Teacher permission
    // ---------------------------------------------------

    if (currentUser.role === "teacher") {
        if (
            classSubject.teacherId !== currentUser.id
        ) {
            throw new AppError(
                "You can only create assignments for your assigned subjects",
                403
            );
        }
    }

    // ---------------------------------------------------
    // 5. School isolation
    // ---------------------------------------------------

    if (
        currentUser.role !== "super_admin" &&
        classSubject.class.schoolId !==
        currentUser.schoolId
    ) {
        throw new AppError(
            "You do not have access to this school",
            403
        );
    }

    // ---------------------------------------------------
    // 6. Validate total marks
    // ---------------------------------------------------

    if (Number(totalMarks) <= 0) {
        throw new AppError(
            "Total marks must be greater than 0",
            400
        );
    }

    // ---------------------------------------------------
    // 7. Create Assignment
    // ---------------------------------------------------

    const assignment = await Assignment.create({
        title: title.trim(),
        description: description || null,
        classSubjectId,
        dueDate,
        totalMarks,
        status: "draft",
    });

    // ---------------------------------------------------
    // 8. Create Attachment Records
    // ---------------------------------------------------

    if (files.length > 0) {
        const attachments = files.map((file) => ({
            assignmentId: assignment.id,

            fileName: file.originalname,

            fileUrl: `/uploads/assignments/${file.filename}`,

            fileKey: null,

            mimeType: file.mimetype,

            fileSize: file.size,
        }));

        await AssignmentAttachment.bulkCreate(
            attachments
        );
    }

    // ---------------------------------------------------
    // 9. Return Assignment with Attachments
    // ---------------------------------------------------

    const createdAssignment =
        await Assignment.findByPk(
            assignment.id,
            {
                include: [
                    {
                        model: AssignmentAttachment,
                        as: "attachments",
                    },
                ],
            }
        );

    return createdAssignment;
};


const getAssignmentsService = async (
    currentUser,
    query = {}
) => {
    const {
        classSubjectId,
        status,
        search,
    } = query;

    const where = {};

    // ---------------------------------------------------
    // Filter by ClassSubject
    // ---------------------------------------------------

    if (classSubjectId) {
        where.classSubjectId = classSubjectId;
    }

    // ---------------------------------------------------
    // Filter by status
    // ---------------------------------------------------

    if (status) {
        where.status = status;
    }

    // ---------------------------------------------------
    // Search by title
    // ---------------------------------------------------

    if (search) {
        where.title = {
            [Op.iLike]: `%${search}%`,
        };
    }

    // ---------------------------------------------------
    // Build ClassSubject filter
    // ---------------------------------------------------

    const classSubjectWhere = {};

    // ---------------------------------------------------
    // Student access
    // ---------------------------------------------------

    if (currentUser.role === "student") {
        const studentSubjects =
            await StudentSubject.findAll({
                where: {
                    studentId: currentUser.id,
                    status: "active",
                },

                attributes: ["classSubjectId"],
            });

        const classSubjectIds =
            studentSubjects.map(
                (item) => item.classSubjectId
            );

        if (classSubjectIds.length === 0) {
            return [];
        }

        where.classSubjectId = {
            [Op.in]: classSubjectIds,
        };

        // Students can only see published assignments
        where.status = "published";
    }

    // ---------------------------------------------------
    // Teacher access
    // ---------------------------------------------------

    if (currentUser.role === "teacher") {
        classSubjectWhere.teacherId =
            currentUser.id;
    }

    // ---------------------------------------------------
    // Fetch assignments
    // ---------------------------------------------------

    const assignments =
        await Assignment.findAll({
            where,

            include: [
                {
                    model: ClassSubject,
                    as: "classSubject",

                    // -------------------------------------
                    // ClassSubject filters
                    // -------------------------------------

                    where: classSubjectWhere,

                    include: [
                        // ---------------------------------
                        // CLASS
                        // ---------------------------------

                        {
                            model: Class,
                            as: "class",

                            // School isolation belongs
                            // to the Class include
                            ...(currentUser.role !==
                                "super_admin" && {
                                where: {
                                    schoolId:
                                        currentUser.schoolId,
                                },
                            }),
                        },

                        // ---------------------------------
                        // SUBJECT
                        // ---------------------------------

                        {
                            model: Subject,
                            as: "subject",
                        },

                        // ---------------------------------
                        // TEACHER
                        // ---------------------------------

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

                // -----------------------------------------
                // ASSIGNMENT ATTACHMENTS
                // -----------------------------------------

                {
                    model: AssignmentAttachment,
                    as: "attachments",
                },
            ],

            order: [
                ["dueDate", "ASC"],
            ],
        });

    return assignments;
};



// =====================================================
// GET ASSIGNMENT BY ID
// =====================================================

const getAssignmentByIdService = async (
    assignmentId,
    currentUser
) => {
    const assignment = await Assignment.findByPk(
        assignmentId,
        {
            include: [
                {
                    model: ClassSubject,
                    as: "classSubject",

                    include: [
                        {
                            model: Class,
                            as: "class",
                        },
                        {
                            model: Subject,
                            as: "subject",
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

                {
                    model: AssignmentAttachment,
                    as: "attachments",
                },
            ],
        }
    );

    if (!assignment) {
        throw new AppError("Assignment not found", 404);
    }

    // ---------------------------------------------------
    // School permission
    // ---------------------------------------------------

    const classSchoolId =
        assignment.classSubject.class.schoolId;

    if (
        currentUser.role !== "super_admin" &&
        classSchoolId !== currentUser.schoolId
    ) {
        throw new AppError(
            "You do not have access to this assignment",
            403
        );
    }

    // ---------------------------------------------------
    // Teacher permission
    // ---------------------------------------------------

    if (
        currentUser.role === "teacher" &&
        assignment.classSubject.teacherId !== currentUser.id
    ) {
        throw new AppError(
            "You do not have access to this assignment",
            403
        );
    }

    // ---------------------------------------------------
    // Student permission
    // ---------------------------------------------------

    if (currentUser.role === "student") {
        const enrollment = await StudentSubject.findOne({
            where: {
                studentId: currentUser.id,
                classSubjectId: assignment.classSubjectId,
                status: "active",
            },
        });

        if (!enrollment) {
            throw new AppError(
                "You are not enrolled in this subject",
                403
            );
        }

        if (assignment.status !== "published") {
            throw new AppError(
                "This assignment is not available",
                403
            );
        }
    }

    return assignment;
};

// =====================================================
// UPDATE ASSIGNMENT
// =====================================================

const updateAssignmentService = async (
    assignmentId,
    data,
    currentUser
) => {
    const assignment = await Assignment.findByPk(
        assignmentId,
        {
            include: [
                {
                    model: ClassSubject,
                    as: "classSubject",
                    include: [
                        {
                            model: Class,
                            as: "class",
                        },
                    ],
                },
            ],
        }
    );

    if (!assignment) {
        throw new AppError("Assignment not found", 404);
    }
    const wasPublished = assignment.status === "published";

    // ---------------------------------------------------
    // School permission
    // ---------------------------------------------------

    const classSchoolId =
        assignment.classSubject.class.schoolId;

    if (
        currentUser.role !== "super_admin" &&
        classSchoolId !== currentUser.schoolId
    ) {
        throw new AppError(
            "You do not have access to this assignment",
            403
        );
    }

    // ---------------------------------------------------
    // Teacher permission
    // ---------------------------------------------------

    if (
        currentUser.role === "teacher" &&
        assignment.classSubject.teacherId !== currentUser.id
    ) {
        throw new AppError(
            "You can only update your own assignments",
            403
        );
    }

    // ---------------------------------------------------
    // Students cannot update
    // ---------------------------------------------------

    if (currentUser.role === "student") {
        throw new AppError(
            "Students cannot update assignments",
            403
        );
    }

    // ---------------------------------------------------
    // Closed assignment cannot be updated
    // ---------------------------------------------------

    if (assignment.status === "closed") {
        throw new AppError(
            "Closed assignment cannot be updated",
            400
        );
    }

    // ---------------------------------------------------
    // IMPORTANT:
    // classSubjectId cannot be changed
    // ---------------------------------------------------

    if (data.classSubjectId) {
        throw new AppError(
            "classSubjectId cannot be changed",
            400
        );
    }

    // ---------------------------------------------------
    // Update allowed fields
    // ---------------------------------------------------

    if (data.title !== undefined) {
        assignment.title = data.title.trim();
    }

    if (data.description !== undefined) {
        assignment.description = data.description;
    }

    if (data.dueDate !== undefined) {
        assignment.dueDate = data.dueDate;
    }

    if (data.totalMarks !== undefined) {
        if (Number(data.totalMarks) <= 0) {
            throw new AppError(
                "Total marks must be greater than 0",
                400
            );
        }

        assignment.totalMarks = data.totalMarks;
    }

    if (data.status !== undefined) {
        if (
            !["draft", "published", "closed"].includes(
                data.status
            )
        ) {
            throw new AppError(
                "Invalid assignment status",
                400
            );
        }

        assignment.status = data.status;
    }

    await assignment.save();

    if (!wasPublished && assignment.status === "published") {
        await createAssignmentNotificationsService(
            assignment,
            assignment.classSubjectId
        );
    }

    return assignment;
};

// =====================================================
// CLOSE ASSIGNMENT
// =====================================================

const closeAssignmentService = async (
    assignmentId,
    currentUser
) => {
    const assignment = await Assignment.findByPk(
        assignmentId,
        {
            include: [
                {
                    model: ClassSubject,
                    as: "classSubject",
                    include: [
                        {
                            model: Class,
                            as: "class",
                        },
                    ],
                },
            ],
        }
    );

    if (!assignment) {
        throw new AppError("Assignment not found", 404);
    }

    // ---------------------------------------------------
    // School permission
    // ---------------------------------------------------

    const classSchoolId =
        assignment.classSubject.class.schoolId;

    if (
        currentUser.role !== "super_admin" &&
        classSchoolId !== currentUser.schoolId
    ) {
        throw new AppError(
            "You do not have access to this assignment",
            403
        );
    }

    // ---------------------------------------------------
    // Teacher permission
    // ---------------------------------------------------

    if (
        currentUser.role === "teacher" &&
        assignment.classSubject.teacherId !== currentUser.id
    ) {
        throw new AppError(
            "You can only close your own assignments",
            403
        );
    }

    // ---------------------------------------------------
    // Student cannot close
    // ---------------------------------------------------

    if (currentUser.role === "student") {
        throw new AppError(
            "Students cannot close assignments",
            403
        );
    }

    // ---------------------------------------------------
    // Already closed
    // ---------------------------------------------------

    if (assignment.status === "closed") {
        throw new AppError(
            "Assignment is already closed",
            400
        );
    }

    // ---------------------------------------------------
    // Soft close
    // ---------------------------------------------------

    assignment.status = "closed";

    await assignment.save();

    return assignment;
};

// =====================================================
// EXPORT SERVICES
// =====================================================

module.exports = {
    createAssignmentService,
    getAssignmentsService,
    getAssignmentByIdService,
    updateAssignmentService,
    closeAssignmentService,
};