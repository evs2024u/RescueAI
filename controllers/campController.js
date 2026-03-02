// controllers/campController.js
import BloodDonationCamp from "../model/BloodDonationCamp.js";
import User from "../model/User.js";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* ============================
   GEOCODE ADDRESS → {lat, lng}
   Tries multiple fallback strategies
============================ */
const geocodeAddress = async (address) => {
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);

  const queriesToTry = [
    address,
    parts.slice(-3).join(", "),
    parts.slice(-2).join(", "),
    parts[parts.length - 1],
  ].filter((q, i, arr) => q && arr.indexOf(q) === i);

  for (const query of queriesToTry) {
    try {
      const encoded = encodeURIComponent(query);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encoded}&format=json&limit=1`,
        { headers: { "User-Agent": "RescueAI-BloodApp/1.0" } }
      );
      const data = await res.json();
      if (data && data.length > 0) {
        console.log(`✅ Geocoded "${query}" successfully`);
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        };
      }
    } catch (err) {
      console.error(`Geocoding attempt failed for "${query}":`, err.message);
    }
    await new Promise((r) => setTimeout(r, 300));
  }

  return null;
};

/* ============================
   SEND CAMP EMAIL TO DONOR
============================ */
const sendCampEmail = async (donor, camp, coords) => {
  try {
    const campDate = new Date(camp.date).toLocaleDateString("en-US", {
      weekday: "long", year: "numeric", month: "long", day: "numeric",
    });
    const mapsUrl = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;

    await transporter.sendMail({
      from: `"RescueAI Blood Donation" <${process.env.EMAIL_USER}>`,
      to: donor.email,
      subject: `🩸 Blood Donation Camp Near You — ${camp.campName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #C1403D;">🩸 Blood Donation Camp</h2>
          <p>Dear <strong>${donor.name}</strong>,</p>
          <p>A blood donation camp is being organised near you. Your contribution can save lives!</p>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Camp Name:</strong> ${camp.campName}</p>
            <p><strong>Organised by:</strong> ${camp.hospitalName}</p>
            <p><strong>Date:</strong> ${campDate}</p>
            <p><strong>Time:</strong> ${camp.time}</p>
            <p><strong>Location:</strong> ${camp.location.address}</p>
            ${camp.description ? `<p><strong>Details:</strong> ${camp.description}</p>` : ""}
          </div>
          <a href="${mapsUrl}" style="display:inline-block;background:#C1403D;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:10px;">
            📍 Get Directions
          </a>
          <p style="margin-top:20px;color:#666;font-size:13px;">
            This is an automated notification from RescueAI.
          </p>
        </div>
      `,
    });
    return true;
  } catch (err) {
    console.error(`Failed to send camp email to ${donor.email}:`, err.message);
    return false;
  }
};

/* ============================
   CREATE CAMP (Hospital only)
============================ */
export const createCamp = async (req, res) => {
  try {
    if (req.user.role !== "hospital") {
      return res.status(403).json({ success: false, message: "Only hospitals can create camps" });
    }

    const { campName, description, date, time, address } = req.body;

    if (!campName || !date || !time || !address) {
      return res.status(400).json({
        success: false,
        message: "campName, date, time, and address are required",
      });
    }

    // Step 1: Geocode address — coords is declared here at function scope
    console.log("🗺️ Geocoding address:", address);
    const coords = await geocodeAddress(address);
    console.log("🗺️ Geocode result:", coords);

    if (!coords) {
      return res.status(400).json({
        success: false,
        message: "Could not locate this address. Try adding your city or state — e.g. 'MG Road, Mumbai, Maharashtra'.",
      });
    }

    // Step 2: Create camp in DB
    console.log("🏕️ Creating camp in DB");
    const camp = await BloodDonationCamp.create({
      hospital: req.user._id,
      hospitalName: req.user.name,
      campName,
      description: description || "",
      date: new Date(date),
      time,
      location: {
        address,
        coordinates: {
          type: "Point",
          coordinates: [coords.lng, coords.lat],
        },
      },
    });
    console.log("✅ Camp created:", camp._id);

    // Step 3: Find nearby donors within 5km
    // Falls back to all available donors if 2dsphere index is missing on User model
    console.log("👥 Finding nearby donors");
    let nearbyDonors = [];
    try {
      nearbyDonors = await User.find({
        role: "donor",
        isAvailable: true,
        "location.coordinates": {
          $nearSphere: {
            $geometry: {
              type: "Point",
              coordinates: [coords.lng, coords.lat],
            },
            $maxDistance: 5000,
          },
        },
      }).select("name email phone bloodGroup");
      console.log(`✅ Found ${nearbyDonors.length} nearby donors via geo query`);
    } catch (geoErr) {
      console.warn("⚠️ Geo query failed, falling back to all available donors:", geoErr.message);
      nearbyDonors = await User.find({
        role: "donor",
        isAvailable: true,
      }).select("name email phone bloodGroup");
      console.log(`✅ Fallback: ${nearbyDonors.length} available donors`);
    }

    // Step 4: Notify via socket + email
    console.log("📧 Sending notifications...");
    const emailPromises = [];
    for (const donor of nearbyDonors) {
      if (req.io) {
        req.io.to(`user:${donor._id}`).emit("camp_created", {
          campId: camp._id,
          campName: camp.campName,
          hospitalName: camp.hospitalName,
          date: camp.date,
          time: camp.time,
          address: camp.location.address,
          description: camp.description,
          coordinates: [coords.lng, coords.lat],
        });
      }
      if (donor.email) {
        emailPromises.push(sendCampEmail(donor, camp, coords));
      }
    }

    await Promise.allSettled(emailPromises);
    console.log("✅ All notifications sent");

    return res.status(201).json({
      success: true,
      message: `Camp created successfully. ${nearbyDonors.length} donor(s) notified.`,
      camp: {
        _id: camp._id,
        campName: camp.campName,
        hospitalName: camp.hospitalName,
        date: camp.date,
        time: camp.time,
        location: camp.location,
        description: camp.description,
        status: camp.status,
      },
      notifiedDonors: nearbyDonors.length,
    });

  } catch (err) {
    console.error("❌ createCamp error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error: " + err.message,
    });
  }
};

/* ============================
   GET ALL UPCOMING CAMPS (donors map)
============================ */
export const getUpcomingCamps = async (req, res) => {
  try {
    const camps = await BloodDonationCamp.find({
      status: { $in: ["upcoming", "ongoing"] },
      date: { $gte: new Date() },
    }).sort({ date: 1 }).limit(50);

    return res.status(200).json({ success: true, camps });
  } catch (err) {
    console.error("❌ getUpcomingCamps error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ============================
   GET HOSPITAL'S OWN CAMPS
============================ */
export const getMyCamps = async (req, res) => {
  try {
    if (req.user.role !== "hospital") {
      return res.status(403).json({ success: false, message: "Only hospitals can view their camps" });
    }

    const camps = await BloodDonationCamp.find({ hospital: req.user._id }).sort({ date: -1 });
    return res.status(200).json({ success: true, camps });
  } catch (err) {
    console.error("❌ getMyCamps error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};