const {
  DemoRequest,
  User,
  Notification,
} = require("../models");

const validateDemoRequest = require("../validators/demoRequestValidator");
const validateDemoRequestStatus =
  require("../validators/demoRequestStatusValidator");

const {
  createDemoRequestNotification,
} = require("./notification/notificationFactory");

const { getIO } = require("../config/socket");
const AppError =require("../utils/AppError")
// const sendEmail =require("../utils/sendEmail")
const sendResendEmail = require("../utils/sendResendEmail");

const createDemoRequestService = async (data) => {
  // =====================================================
  // VALIDATE REQUEST
  // =====================================================

  validateDemoRequest(data);

  // =====================================================
  // PREPARE DATA
  // =====================================================

  const demoRequestData = {
    fullName: data.fullName.trim(),
    designation: data.designation.trim(),
    instituteName: data.instituteName.trim(),
    schoolSetup: data.schoolSetup,
    numberOfSchools: Number(data.numberOfSchools),
    numberOfStudents: Number(data.numberOfStudents),
    city: data.city.trim(),
    country: data.country.trim(),
    phone: data.phone.trim(),
    email: data.email.trim().toLowerCase(),
    website: data.website?.trim() || null,
  };

  // =====================================================
  // SAVE DEMO REQUEST
  // =====================================================

  const demoRequest = await DemoRequest.create(
    demoRequestData
  );

  // =====================================================
  // FIND ACTIVE SUPER ADMINS
  // =====================================================

  const superAdmins = await User.findAll({
    where: {
      role: "super_admin",
      isActive: true,
    },

    attributes: ["id","email"],
  });

  // =====================================================
  // IF NO SUPER ADMIN EXISTS
  // =====================================================

  if (superAdmins.length === 0) {
    return demoRequest;
  }


  
  // SEND EMAIL TO ACTIVE SUPER ADMINS
  for (const superAdmin of superAdmins) {
    try {
      await sendResendEmail(
        superAdmin.email,
        `New Demo Request - ${demoRequest.instituteName}`,
        `
          <h2>New Demo Request Received</h2>
          <p>A new demo request has been submitted.</p>

          <p><strong>Name:</strong> ${demoRequest.fullName}</p>
          <p><strong>Designation:</strong> ${demoRequest.designation}</p>
          <p><strong>Institute:</strong> ${demoRequest.instituteName}</p>
          <p><strong>Email:</strong> ${demoRequest.email}</p>
          <p><strong>Phone:</strong> ${demoRequest.phone}</p>
          <p><strong>Schools:</strong> ${demoRequest.numberOfSchools}</p>
          <p><strong>Students:</strong> ${demoRequest.numberOfStudents}</p>
          <p><strong>Location:</strong> ${demoRequest.city}, ${demoRequest.country}</p>
          <p><strong>Website:</strong> ${demoRequest.website || "Not provided"}</p>
        `,
        demoRequest.email
      );

      console.log(
        `Demo request email sent to ${superAdmin.email}`
      );
    } catch (error) {
      console.error(
        `Failed to send demo request email to ${superAdmin.email}:`,
        error.message
      );
    }
  }


  
  // SEND EMAIL TO SUPER ADMINS
  // for (const superAdmin of superAdmins) {
  //   try {
  //     await sendEmail(
  //       superAdmin.email,
  //       `New Demo Request - ${demoRequest.instituteName}`,
  //       `
  //         <h2>New Demo Request Received</h2>

  //         <p>A new demo request has been submitted.</p>

  //         <p><strong>Name:</strong> ${demoRequest.fullName}</p>
  //         <p><strong>Designation:</strong> ${demoRequest.designation}</p>
  //         <p><strong>Institute:</strong> ${demoRequest.instituteName}</p>
  //         <p><strong>Email:</strong> ${demoRequest.email}</p>
  //         <p><strong>Phone:</strong> ${demoRequest.phone}</p>
  //         <p><strong>Schools:</strong> ${demoRequest.numberOfSchools}</p>
  //         <p><strong>Students:</strong> ${demoRequest.numberOfStudents}</p>
  //         <p><strong>Location:</strong> ${demoRequest.city}, ${demoRequest.country}</p>
  //         <p><strong>Website:</strong> ${demoRequest.website || "Not provided"}</p>
  //       `
  //     );

  //     console.log(
  //       `Demo request email sent to ${superAdmin.email}`
  //     );
  //   } catch (error) {
  //     console.error(
  //       `Failed to send demo request email to ${superAdmin.email}:`,
  //       error.message
  //     );
  //   }
  // }

  // =====================================================
  // CREATE NOTIFICATION OBJECTS
  // =====================================================

  const notifications = superAdmins.map(
    (superAdmin) =>
      createDemoRequestNotification({
        userId: superAdmin.id,
        demoRequestId: demoRequest.id,
        fullName: demoRequest.fullName,
        instituteName: demoRequest.instituteName,
      })
  );

  // =====================================================
  // SAVE NOTIFICATIONS
  // =====================================================

  const createdNotifications =
    await Notification.bulkCreate(
      notifications
    );

  // =====================================================
  // SEND REAL-TIME NOTIFICATIONS
  // =====================================================

  const io = getIO();

  createdNotifications.forEach(
    (notification) => {
      io
        .to(`user:${notification.userId}`)
        .emit(
          "notification:new",
          notification
        );
    }
  );

  return demoRequest;
};

const getDemoRequestsService = async () => {
  return await DemoRequest.findAll({
    order: [["createdAt", "DESC"]],
  });
};

const getDemoRequestByID =async (id)=>{
    const getdemobyid = await DemoRequest.findOne({
  where: {
    id: id
  }
  
})
if (!getdemobyid) { 
    throw new AppError( 
        "Demo request not found.",
         404, "DEMO_REQUEST_NOT_FOUND" ); }
    return getdemobyid
}




const updateDemoRequestStatusService = async (
  id,
  status
) => {
  // Find demo request
  const demoRequest =
    await DemoRequest.findByPk(id);

  if (!demoRequest) {
    throw new AppError(
      "Demo request not found.",
      404,
      "DEMO_REQUEST_NOT_FOUND"
    );
  }

  // Validate status transition
  validateDemoRequestStatus(
    demoRequest.status,
    status
  );

  // Update status
  demoRequest.status = status;

  await demoRequest.save();

  return demoRequest;
};




module.exports = {
  createDemoRequestService,
  getDemoRequestsService,
  getDemoRequestByID,
  updateDemoRequestStatusService,
};