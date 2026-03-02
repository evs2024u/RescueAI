import express from "express";
import jwt from "jsonwebtoken";
import Appointment from "../model/Appointment.js";
import BloodBank from "../model/BloodBank.js";
import Donation from "../model/Donation.js";
import User from "../model/User.js";
import { sendAppointmentConfirmation, sendDonationReminder, sendCertificate } from "../services/emailService.js";
import { generateCertificate } from "../services/certificateService.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "rescuebloodsecretkey";

const authMiddleware = (req, res, next) => {
  const token = req.header("Authorization")?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "No token, authorization denied" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Token is not valid" });
  }
};

router.post("/schedule", authMiddleware, async (req, res) => {
  try {
    const { hospitalId, bloodBankId, bloodGroup, scheduledDate, scheduledTime, notes } = req.body;
    const donorId = req.user.id;

    const donor = await User.findById(donorId);
    if (!donor || donor.role !== "donor") {
      return res.status(400).json({ success: false, message: "Only donors can schedule appointments" });
    }

    const appointment = new Appointment({
      donor: donorId,
      hospital: hospitalId || null,
      bloodBank: bloodBankId || null,
      bloodGroup: bloodGroup || donor.bloodGroup,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      notes,
      status: "pending",
    });

    await appointment.save();

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate("donor", "name email phone")
      .populate("hospital", "name address phone")
      .populate("bloodBank", "name address phone");

    await sendAppointmentConfirmation(populatedAppointment);

    res.json({ success: true, appointment: populatedAppointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/my-appointments", authMiddleware, async (req, res) => {
  try {
    const appointments = await Appointment.find({ donor: req.user.id })
      .populate("hospital", "name address phone")
      .populate("bloodBank", "name address phone")
      .sort({ scheduledDate: -1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/nearest-blood-banks", authMiddleware, async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "Coordinates required" });
    }

    const bloodBanks = await BloodBank.find({
      isActive: true,
      location: {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: 50000,
        },
      },
    });

    res.json({ success: true, bloodBanks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/nearest-hospitals", authMiddleware, async (req, res) => {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: "Coordinates required" });
    }

    const hospitals = await User.find({
      role: "hospital",
      "location.coordinates": {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: 50000,
        },
      },
    });

    res.json({ success: true, hospitals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/all-blood-banks", async (req, res) => {
  try {
    const bloodBanks = await BloodBank.find({ isActive: true });
    res.json({ success: true, bloodBanks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/appointments/:id/cancel", authMiddleware, async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, donor: req.user.id },
      { status: "cancelled" },
      { new: true }
    );
    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }
    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/appointments/:id/complete", authMiddleware, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("donor", "name email bloodGroup")
      .populate("hospital", "name")
      .populate("bloodBank", "name");

    if (!appointment) {
      return res.status(404).json({ success: false, message: "Appointment not found" });
    }

    appointment.status = "completed";
    await appointment.save();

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
    await appointment.save();

    await sendCertificate(appointment.donor, donation);

    res.json({ success: true, appointment, donation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/available-slots", authMiddleware, async (req, res) => {
  try {
    const { bloodBankId, hospitalId, date } = req.query;
    const selectedDate = new Date(date);
    const dayOfWeek = selectedDate.getDay();

    if (dayOfWeek === 0) {
      return res.json({ success: true, slots: [], message: "Closed on Sundays" });
    }

    let openTime = 9;
    let closeTime = 17;

    if (bloodBankId) {
      const bloodBank = await BloodBank.findById(bloodBankId);
      if (!bloodBank) {
        return res.status(404).json({ success: false, message: "Blood bank not found" });
      }
      openTime = parseInt(bloodBank.operatingHours.open.split(":")[0]);
      closeTime = parseInt(bloodBank.operatingHours.close.split(":")[0]);
    } else if (hospitalId) {
      const hospital = await User.findById(hospitalId);
      if (!hospital || hospital.role !== "hospital") {
        return res.status(404).json({ success: false, message: "Hospital not found" });
      }
      // Fixed hours for hospitals
    } else {
      return res.status(400).json({ success: false, message: "Location ID required" });
    }

    const query = bloodBankId ? { bloodBank: bloodBankId } : { hospital: hospitalId };
    const existingAppointments = await Appointment.find({
      ...query,
      scheduledDate: {
        $gte: new Date(selectedDate.setHours(0, 0, 0, 0)),
        $lt: new Date(selectedDate.setHours(23, 59, 59, 999)),
      },
      status: { $in: ["pending", "confirmed"] },
    });

    const bookedSlots = existingAppointments.map((apt) => apt.scheduledTime);

    const slots = [];
    for (let hour = openTime; hour < closeTime; hour++) {
      const timeString = `${hour.toString().padStart(2, "0")}:00`;
      if (!bookedSlots.includes(timeString)) {
        slots.push({ time: timeString, available: true });
      }
    }

    res.json({ success: true, slots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/certificate/:donationId", authMiddleware, async (req, res) => {
  try {
    const certificate = await generateCertificate(req.params.donationId);
    res.json({ success: true, certificate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/my-certificates", authMiddleware, async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user.id })
      .populate("hospital", "name")
      .sort({ donationDate: -1 });

    const certificates = donations.map(d => ({
      certificateId: `CERT-${d._id.toString().slice(-8).toUpperCase()}`,
      donationDate: d.donationDate,
      bloodGroup: d.bloodGroup,
      units: d.units,
      hospital: d.hospital?.name || "RescueAI Partner Hospital",
    }));

    res.json({ success: true, certificates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
