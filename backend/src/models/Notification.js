
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Notification = sequelize.define(
  "Notification",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    type: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    entityId: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    entityType: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    timestamps: true,

    indexes: [
      {
        fields: ["userId"],
      },
      {
        fields: ["type"],
      },
      {
        fields: ["entityType", "entityId"],
      },
      {
        fields: ["isRead"],
      },
      {
        fields: ["userId", "isRead"],
      },
    ],
  }
);

module.exports = Notification;



// const { DataTypes } = require("sequelize");
// const { sequelize } = require("../config/database");

// const Notification = sequelize.define(
//   "Notification",
//   {
//     id: {
//       type: DataTypes.UUID,
//       defaultValue: DataTypes.UUIDV4,
//       primaryKey: true,
//     },

//     userId: {
//       type: DataTypes.UUID,
//       allowNull: false,
//     },

//     assignmentId: {
//       type: DataTypes.UUID,
//       allowNull: false,
//     },

//     title: {
//       type: DataTypes.STRING,
//       allowNull: false,
//     },

//     message: {
//       type: DataTypes.TEXT,
//       allowNull: false,
//     },

//     isRead: {
//       type: DataTypes.BOOLEAN,
//       allowNull: false,
//       defaultValue: false,
//     },
//   },
//   {
//     timestamps: true,

//     indexes: [
//       {
//         fields: ["userId"],
//       },
//       {
//         fields: ["assignmentId"],
//       },
//       {
//         fields: ["isRead"],
//       },
//       {
//         fields: ["userId", "isRead"],
//       },
//     ],
//   }
// );

// module.exports = Notification;




