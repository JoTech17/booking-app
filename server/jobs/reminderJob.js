import cron from "node-cron";
import Booking from "../models/Booking.js";
import { sendMail } from "../utils/mailer.js";

const HOUR = 60 * 60 * 1000;
let running = false;

export const sendDueReminders = async () => {
  const windowHours = Number(process.env.REMINDER_HOURS || 24);
  const now = new Date();

  const bookings = await Booking.find({
    status: { $ne: "cancelled" },
    reminderSent: { $ne: true },
  })
    .populate("customer", "name email")
    .populate("service", "name")
    .populate("business", "name address");

  for (const b of bookings) {
    const start = new Date(`${b.date}T${b.startTime}:00`);
    const diff = start - now;

    // Pazhaya booking, illa innum neram irukku na skip
    if (diff <= 0 || diff > windowHours * HOUR) continue;
    if (!b.customer?.email) continue;

    try {
      const preview = await sendMail({
        to: b.customer.email,
        subject: `Reminder: ${b.service?.name} at ${b.business?.name}`,
        text:
          `Hi ${b.customer.name},\n\n` +
          `This is a reminder for your appointment.\n\n` +
          `Business: ${b.business?.name}\n` +
          `Service: ${b.service?.name}\n` +
          `Date: ${b.date}\n` +
          `Time: ${b.startTime} - ${b.endTime}\n` +
          `Address: ${b.business?.address || "-"}\n\n` +
          `See you soon!`,
      });

      b.reminderSent = true;
      await b.save();

      console.log(`Reminder sent to ${b.customer.email} for ${b.date} ${b.startTime}`);
      if (preview) console.log("Preview:", preview);
    } catch (error) {
      console.error("Reminder failed:", error.message);
    }
  }
};

export const startReminderJob = () => {
  // Ovvoru nimidamum check pannum
  cron.schedule("* * * * *", async () => {
    if (running) return;
    running = true;
    try {
      await sendDueReminders();
    } catch (error) {
      console.error("Reminder job error:", error.message);
    } finally {
      running = false;
    }
  });
  console.log("Reminder job started");
};