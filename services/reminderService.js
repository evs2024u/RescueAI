import Appointment from "../model/Appointment.js";
import { sendDonationReminder } from "./emailService.js";

/**
 * Checks for upcoming appointments (in the next 1 hour) and sends reminder emails.
 * Only sends to appointments that haven't been reminded yet.
 */
export const checkAndSendReminders = async () => {
    try {
        const now = new Date();
        const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

        // Find appointments that are:
        // 1. Pending or Confirmed
        // 2. Scheduled for today/now until 1 hour from now
        // 3. Haven't had a reminder sent yet
        const appointments = await Appointment.find({
            status: { $in: ["pending", "confirmed"] },
            scheduledDate: { $gte: now, $lte: oneHourFromNow },
            reminderSent: { $ne: true }
        }).populate("donor", "name email");

        console.log(`🔍 Checking for reminders: found ${appointments.length} upcoming appointments`);

        for (const appointment of appointments) {
            // Logic to check if scheduledTime matches current hour?
            // For simplicity, we'll just send if the date range matches.

            await sendDonationReminder(appointment);

            // Mark as reminded so we don't send again
            appointment.reminderSent = true;
            await appointment.save();

            console.log(`📧 Reminder sent to ${appointment.donor.email} for appointment at ${appointment.scheduledTime}`);
        }
    } catch (error) {
        console.error("❌ Error checking reminders:", error);
    }
};

/**
 * Start a background interval to check for reminders every 15 minutes.
 */
export const startReminderService = () => {
    console.log("🚀 Reminder Service Started");

    // Initial check
    checkAndSendReminders();

    // Set interval (every 15 minutes)
    setInterval(checkAndSendReminders, 15 * 60 * 1000);
};

export default startReminderService;
