import nodemailer from "nodemailer";

let transporterPromise = null;

const createTransporter = async () => {
  // .env la SMTP_HOST irundha real SMTP use pannum
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_PORT === "465",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }

  // Illa na Ethereal (fake inbox) use pannum
  const account = await nodemailer.createTestAccount();
  console.log("Using Ethereal test inbox:", account.user);
  return nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: { user: account.user, pass: account.pass },
  });
};

const getTransporter = () => {
  if (!transporterPromise) {
    transporterPromise = createTransporter().catch((err) => {
      transporterPromise = null; // fail aana marupadiyum try pannum
      throw err;
    });
  }
  return transporterPromise;
};

export const sendMail = async ({ to, subject, text }) => {
  const transporter = await getTransporter();
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || '"Booking App" <no-reply@bookingapp.test>',
    to,
    subject,
    text,
  });
  return nodemailer.getTestMessageUrl(info) || null; // Ethereal preview link
};