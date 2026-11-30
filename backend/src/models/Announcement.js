const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Announcement = sequelize.define(
  "Announcement",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    // null = sab schools (sirf Super Admin)
    schoolId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Announcement title is required.",
        },
        len: {
          args: [3, 200],
          msg: "Announcement title must be between 3 and 200 characters.",
        },
      },
    },

    message: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Announcement message is required.",
        },
      },
    },

    audience: {
      type: DataTypes.ENUM(
        "EVERYONE",
        "ADMIN",
        "TEACHERS",
        "STUDENTS",
        "INDIVIDUAL",
        "CLASS",
        "SUBJECT"
      ),
      allowNull: false,
      defaultValue: "EVERYONE",
    },

    classId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // ClassSubject ki id (subject + class + teacher)
    classSubjectId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    targetUserId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    priority: {
      type: DataTypes.ENUM("HIGH", "MEDIUM", "LOW"),
      allowNull: false,
      defaultValue: "MEDIUM",
    },

    status: {
      type: DataTypes.ENUM(
        "DRAFT",
        "PUBLISHED",
        "SCHEDULED",
        "ARCHIVED"
      ),
      allowNull: false,
      defaultValue: "DRAFT",
    },

    // Scheduled announcement kab bheji jaye
    publishAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Asal mein kab bheji gayi
    publishedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: "announcements",
    timestamps: true,
  }
);

module.exports = Announcement;



// const { DataTypes } = require("sequelize");
// const { sequelize } = require("../config/database");
// const Announcement = sequelize.define(
//   "Announcement",
//   {
//     id: {
//       type: DataTypes.UUID,
//       defaultValue: DataTypes.UUIDV4,
//       primaryKey: true,
//     },

//     schoolId: {
//       type: DataTypes.UUID,
//       allowNull: true,
//     },

//     title: {
//       type: DataTypes.STRING,
//       allowNull: false,
//       validate: {
//         notEmpty: {
//           msg: "Announcement title is required.",
//         },
//         len: {
//           args: [3, 200],
//           msg: "Announcement title must be between 3 and 200 characters.",
//         },
//       },
//     },

//     message: {
//       type: DataTypes.TEXT,
//       allowNull: false,
//       validate: {
//         notEmpty: {
//           msg: "Announcement message is required.",
//         },
//       },
//     },

//     audience: {
//       type: DataTypes.ENUM(
//         "EVERYONE",
//         "ADMIN",
//         "TEACHERS",
//         "STUDENTS",
//         "INDIVIDUAL",
//         "CLASS"
//       ),
//       allowNull: false,
//       defaultValue: "EVERYONE",
//     },

//     classId: {
//       type: DataTypes.UUID,
//       allowNull: true,
//     },
//     targetUserId: {
//       type: DataTypes.UUID,
//       allowNull: true,
//     },
//     priority: {
//       type: DataTypes.ENUM("HIGH", "MEDIUM", "LOW"),
//       allowNull: false,
//       defaultValue: "MEDIUM",
//     },

//     status: {
//       type: DataTypes.ENUM(
//         "DRAFT",
//         "PUBLISHED",
//         "SCHEDULED",
//         "ARCHIVED"
//       ),
//       allowNull: false,
//       defaultValue: "DRAFT",
//     },

//     publishAt: {
//       type: DataTypes.DATE,
//       allowNull: true,
//     },

//     createdBy: {
//       type: DataTypes.UUID,
//       allowNull: false,
//     },
//   },
//   {
//     tableName: "announcements",
//     timestamps: true,
//   }
// );

// module.exports = Announcement;