const express = require("express");

const router = express.Router();

const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus,
} = require(
  "../controllers/complaintController"
);

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const adminMiddleware = require(
  "../middleware/adminMiddleware"
);

router.post(
  "/",
  createComplaint
);

router.get(
  "/my",
  authMiddleware,
  getMyComplaints
);

router.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  getAllComplaints
);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateComplaintStatus
);

module.exports = router;