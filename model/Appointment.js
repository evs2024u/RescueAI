import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    donor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    bloodBank: { type: mongoose.Schema.Types.ObjectId, ref: "BloodBank" },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      required: true,
    },
    scheduledDate: { type: Date, required: true },
    scheduledTime: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled", "no_show"],
      default: "pending",
    },
    notificationSent: { type: Boolean, default: false },
    notificationTime: { type: Date },
    notes: { type: String },
    donation: { type: mongoose.Schema.Types.ObjectId, ref: "Donation" },
  },
  { timestamps: true }
);

appointmentSchema.index({ donor: 1 });
appointmentSchema.index({ scheduledDate: 1 });
appointmentSchema.index({ status: 1 });

export default mongoose.model("Appointment", appointmentSchema);
