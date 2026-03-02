// routes/campRoutes.js
import express from "express";
import protect from "../middleware/authMiddleware.js";
import { createCamp, getUpcomingCamps, getMyCamps } from "../controllers/campController.js";

const router = express.Router();

const attachSocketIO = (req, res, next) => {
  req.io = req.app.get("io");
  next();
};

// Hospital creates a camp
router.post("/create", protect, attachSocketIO, createCamp);

// All upcoming camps (donors see this on map)
router.get("/upcoming", protect, getUpcomingCamps);

// Hospital's own camps
router.get("/my-camps", protect, getMyCamps);

export default router;