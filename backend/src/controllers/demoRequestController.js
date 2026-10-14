const asyncHandler = require("../middleware/asyncHandler")

const {
  createDemoRequestService,
  getDemoRequestsService,
  getDemoRequestByID,
  updateDemoRequestStatusService,
} = require("../services/demoRequestService");

const createDemoRequest = asyncHandler(
  async (req, res) => {
    const demoRequest =
      await createDemoRequestService(req.body);

    return res.status(201).json({
      success: true,
      message:
        "Demo request submitted successfully.",
      data: demoRequest,
    });
  }
);
const getDemoRequests = asyncHandler(async (req, res) => {
  const demoRequests = await getDemoRequestsService();

  return res.status(200).json({
    success: true,
    data: demoRequests,
  });
});

const getDemoRequestID =asyncHandler(async (req,res)=>{
    const getDemoById = await getDemoRequestByID(req.params.id)
    return res.status(200).json({
        success:true,
        data:getDemoById
    })
})

const updateDemoRequestStatus = asyncHandler(
  async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const demoRequest =
      await updateDemoRequestStatusService(
        id,
        status
      );

    return res.status(200).json({
      success: true,
      message: "Demo request status updated successfully.",
      data: demoRequest,
    });
  }
);


module.exports = {
  createDemoRequest,
  getDemoRequests,
  getDemoRequestID,
  updateDemoRequestStatus
};