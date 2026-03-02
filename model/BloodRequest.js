import mongoose from "mongoose";

const bloodRequestSchema = new mongoose.Schema({
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  hospitalName: { type: String, required: true },
  bloodGroup: { type: String, required: true },
  units: { type: Number, required: true },
  urgency: { type: String, enum: ["low", "medium", "high"], default: "medium" },

  description: { type: String },

  status: {
    type: String,
    enum: ["open", "in_progress", "completed", "expired"],
    default: "open",
  },

  acceptedDonor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  acceptedAt: {
    type: Date,
    default: null,
  },

  // NEW: unique code generated when donor accepts
  donorCode: {
    type: String,
    default: null,
  },

  location: {
    address: { type: String, required: true },
    coordinates: {
      type: { type: String, default: "Point" },
      coordinates: { type: [Number], required: true },
    },
  },

  createdAt: { type: Date, default: Date.now },
});

bloodRequestSchema.index({ "location.coordinates": "2dsphere" });
bloodRequestSchema.index({ donorCode: 1 }); // fast lookup by code

export default mongoose.model("BloodRequest", bloodRequestSchema);
