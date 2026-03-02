// model/BloodDonationCamp.js
import mongoose from "mongoose";

const bloodDonationCampSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  hospitalName: { type: String, required: true },

  campName: { type: String, required: true },
  description: { type: String },

  date: { type: Date, required: true },
  time: { type: String, required: true }, // e.g. "10:00 AM"

  location: {
    address: { type: String, required: true },
    coordinates: {
      type: { type: String, default: "Point" },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
  },

  status: {
    type: String,
    enum: ["upcoming", "ongoing", "completed", "cancelled"],
    default: "upcoming",
  },

  createdAt: { type: Date, default: Date.now },
});

bloodDonationCampSchema.index({ "location.coordinates": "2dsphere" });

export default mongoose.model("BloodDonationCamp", bloodDonationCampSchema);