// routes/donationRoutes.js
import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  confirmDonation,
  getDonorDashboard,
  getHospitalDashboard,
  acceptBloodRequest,
  verifyDonorCode,
} from "../controllers/donationController.js";

const router = express.Router();

const attachSocketIO = (req, res, next) => {
  req.io = req.app.get('io');
  next();
};

// Donor accepts a blood request (now also returns donorCode)
router.post("/accept", protect, attachSocketIO, acceptBloodRequest);

// Hospital verifies donor code
router.post("/verify-code", protect, verifyDonorCode);

// Hospital confirms donation
router.post("/confirm", protect, attachSocketIO, confirmDonation);

// Donor dashboard
router.get("/dashboard/donor", protect, getDonorDashboard);

// Hospital dashboard
router.get("/dashboard/hospital", protect, getHospitalDashboard);

export default router;