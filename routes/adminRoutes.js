import express from "express";
import jwt from "jsonwebtoken";
import Admin from "../model/Admin.js";
import User from "../model/User.js";
import Donation from "../model/Donation.js";
import BloodRequest from "../model/BloodRequest.js";
import BloodBank from "../model/BloodBank.js";
import Appointment from "../model/Appointment.js";
import Notification from "../model/Notification.js";

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "rescuebloodsecretkey";

const authMiddleware = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "No token, authorization denied" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Token is not valid" });
  }
};

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = password === admin.password;
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: admin._id, role: admin.role }, JWT_SECRET, { expiresIn: "7d" });
    res.json({
      success: true,
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/dashboard-stats", authMiddleware, async (req, res) => {
  try {
    const totalDonors = await User.countDocuments({ role: "donor" });
    const totalHospitals = await User.countDocuments({ role: "hospital" });
    const totalDonations = await Donation.countDocuments();
    const totalBloodRequests = await BloodRequest.countDocuments();
    const totalBloodBanks = await BloodBank.countDocuments({ isActive: true });
    const totalAppointments = await Appointment.countDocuments();

    const recentDonations = await Donation.find()
      .populate("donor", "name email bloodGroup")
      .populate("hospital", "name")
      .sort({ donationDate: -1 })
      .limit(10);

    const pendingAppointments = await Appointment.find({ status: "pending" })
      .populate("donor", "name email bloodGroup")
      .sort({ scheduledDate: 1 })
      .limit(10);

    const bloodTypeStats = await Donation.aggregate([
      { $group: { _id: "$bloodGroup", count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalDonors,
        totalHospitals,
        totalDonations,
        totalBloodRequests,
        totalBloodBanks,
        totalAppointments,
        bloodTypeStats,
      },
      recentDonations,
      pendingAppointments,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/users", authMiddleware, async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query)
      .select("-password")
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await User.countDocuments(query);
    res.json({ success: true, users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/users/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, isAvailable, bloodGroup, role } = req.body;
    const user = await User.findByIdAndUpdate(
      id,
      { name, phone, isAvailable, bloodGroup, role },
      { new: true }
    ).select("-password");
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/users/:id", authMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/blood-banks", authMiddleware, async (req, res) => {
  try {
    const bloodBanks = await BloodBank.find({ isActive: true });
    res.json({ success: true, bloodBanks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/blood-banks", authMiddleware, async (req, res) => {
  try {
    const bloodBank = new BloodBank(req.body);
    await bloodBank.save();
    res.json({ success: true, bloodBank });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/blood-banks/:id", authMiddleware, async (req, res) => {
  try {
    const bloodBank = await BloodBank.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, bloodBank });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/appointments", authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const appointments = await Appointment.find(query)
      .populate("donor", "name email bloodGroup phone")
      .populate("hospital", "name address")
      .populate("bloodBank", "name address")
      .sort({ scheduledDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await Appointment.countDocuments(query);
    res.json({ success: true, appointments, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/users/:id/verify", authMiddleware, async (req, res) => {
  try {
    const { isVerified } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { isVerified }, { new: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/appointments/:id", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate("donor", "name email bloodGroup")
      .populate("hospital", "name")
      .populate("bloodBank", "name");

    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    appointment.status = status;

    if (status === "completed") {
      const donation = new Donation({
        donor: appointment.donor._id,
        hospital: appointment.hospital?._id || null,
        bloodBank: appointment.bloodBank?._id || null,
        bloodGroup: appointment.bloodGroup,
        units: 350,
        donationDate: new Date(),
        bloodRequest: null,
      });
      await donation.save();
      appointment.donation = donation._id;

      // Send certificate email
      try {
        const { sendCertificate } = await import("../services/emailService.js");
        await sendCertificate(appointment.donor, donation);
      } catch (err) {
        console.error("Failed to send certificate", err);
      }

      // Create in-app notifications
      const locationName = appointment.hospital?.name || appointment.bloodBank?.name || "Facility";

      // 1. Donation completed notification
      await Notification.create({
        recipient: appointment.donor._id,
        donor: appointment.donor._id,
        donation: donation._id,
        appointment: appointment._id,
        type: "donation_completed",
        priority: "high",
        title: "Thank You, Hero!",
        message: `Your blood donation of ${donation.bloodGroup} (${donation.units}ml) at ${locationName} has been successfully recorded. You've helped save lives!`,
        hospital: { id: appointment.hospital?._id, name: locationName },
        bloodGroup: donation.bloodGroup,
        units: donation.units,
      });

      // 2. Certificate ready notification
      await Notification.create({
        recipient: appointment.donor._id,
        donor: appointment.donor._id,
        donation: donation._id,
        type: "certificate_ready",
        priority: "normal",
        title: "Certificate of Appreciation Ready",
        message: `Your official donation certificate is now available. View and download it from your Dashboard.`,
        hospital: { id: appointment.hospital?._id, name: locationName },
        bloodGroup: donation.bloodGroup,
      });

      // Emit real-time socket notifications
      try {
        const io = req.app.get('io');
        if (io) {
          io.to(`user:${appointment.donor._id}`).emit("notification", {
            type: "donation_completed",
            title: "Thank You, Hero!",
            message: `Your donation at ${locationName} is confirmed`,
          });
          io.to(`user:${appointment.donor._id}`).emit("notification", {
            type: "certificate_ready",
            title: "Certificate Ready",
            message: `Your certificate is available for download`,
          });
        }
      } catch (e) {
        console.error("Socket emit failed", e);
      }
    }

    await appointment.save();
    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/donations", authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const donations = await Donation.find()
      .populate("donor", "name email bloodGroup")
      .populate("hospital", "name address")
      .sort({ donationDate: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await Donation.countDocuments();
    res.json({ success: true, donations, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/blood-requests", authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const requests = await BloodRequest.find(query)
      .populate("hospital", "name address")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await BloodRequest.countDocuments(query);
    res.json({ success: true, requests, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
