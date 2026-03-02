import Appointment from "../model/Appointment.js";
import Notification from "../model/Notification.js";
import { sendDonationReminder } from "./emailService.js";

const checkAppointments = async () => {
  try {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    const appointmentsToNotify = await Appointment.find({
      status: { $in: ["pending", "confirmed"] },
      scheduledDate: {
        $gte: new Date(now.setHours(now.getHours(), 0, 0, 0)),
        $lt: new Date(oneHourLater.setHours(oneHourLater.getHours(), 59, 59, 999)),
      },
      notificationSent: false,
    }).populate("donor", "name email phone").populate("hospital", "name").populate("bloodBank", "name");

    for (const appointment of appointmentsToNotify) {
      // Send email reminder
      await sendDonationReminder(appointment);

      // Create in-app notification
      const locationName = appointment.hospital?.name || appointment.bloodBank?.name || "Designated Location";
      await Notification.create({
        recipient: appointment.donor._id,
        donor: appointment.donor._id,
        appointment: appointment._id,
        type: "appointment_reminder",
        priority: "high",
        title: "Upcoming Donation Appointment",
        message: `Your blood donation at ${locationName} is coming up at ${appointment.scheduledTime}. Remember to stay hydrated and eat well!`,
        hospital: {
          id: appointment.hospital?._id || null,
          name: locationName,
        },
        bloodGroup: appointment.bloodGroup,
        metadata: {
          scheduledDate: appointment.scheduledDate,
          scheduledTime: appointment.scheduledTime,
          locationName,
        },
      });

      // Emit real-time socket notification if io is available
      try {
        const { default: app } = await import("../server.js");
        const io = app.get("io");
        if (io) {
          io.to(`user:${appointment.donor._id}`).emit("notification", {
            type: "appointment_reminder",
            title: "Upcoming Donation Appointment",
            message: `Your donation at ${locationName} is at ${appointment.scheduledTime}`,
          });
        }
      } catch (e) {
        // io might not be available in all environments
      }

      appointment.notificationSent = true;
      appointment.notificationTime = new Date();
      await appointment.save();
      console.log(`📧 Reminder sent to ${appointment.donor.email} for appointment at ${appointment.scheduledTime}`);
    }
  } catch (error) {
    console.error("Error checking appointments:", error);
  }
};

export const startScheduler = () => {
  console.log("🔔 Notification Scheduler Started");
  checkAppointments();
  setInterval(checkAppointments, 15 * 60 * 1000);
};

export default startScheduler;

