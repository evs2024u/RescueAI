// model/Notification.js
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  // Keep backward compat
  donor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  bloodRequest: { type: mongoose.Schema.Types.ObjectId, ref: "BloodRequest" },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
  donation: { type: mongoose.Schema.Types.ObjectId, ref: "Donation" },
  hospital: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: String,
    location: String
  },
  bloodGroup: String,
  units: Number,
  urgency: String,
  title: { type: String, default: "Notification" },
  message: { type: String },
  type: {
    type: String,
    enum: [
      "blood_request",
      "donation_confirmed",
      "appointment_reminder",
      "appointment_confirmed",
      "appointment_cancelled",
      "certificate_ready",
      "donation_completed",
      "system",
      "general"
    ],
    default: "general"
  },
  priority: {
    type: String,
    enum: ["low", "normal", "high", "urgent"],
    default: "normal"
  },
  isDelivered: { type: Boolean, default: false },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
  metadata: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ donor: 1, isRead: 1 });

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
