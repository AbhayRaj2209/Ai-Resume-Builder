// utils/mailer.js — sends transactional email through Gmail (EMAIL_USER / EMAIL_PASS).
import nodemailer from 'nodemailer';

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
  }
  return transporter;
};

export const isMailConfigured = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

// Returns true when the message was handed to the mail server. Failures are logged, not
// thrown, so callers can answer the user the same way either way (no account enumeration).
// Outside production the link is also logged, so local development works without SMTP.
export const sendLinkEmail = async ({ to, subject, intro, link, linkText, outro }) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[mail] ${subject} for ${to}: ${link}`);
  }
  if (!isMailConfigured()) return false;

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text: `${intro}\n\n${link}\n\n${outro}`,
      html: `<p>${intro}</p><p><a href="${link}">${linkText}</a></p><p style="color:#666">${outro}</p>`
    });
    return true;
  } catch (error) {
    console.error(`${subject} email to ${to} failed:`, error.message);
    return false;
  }
};
