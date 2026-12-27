import nodemailer from "nodemailer";
import { BUSINESS_INFO } from "./constants";
import { prisma, isDatabaseConfigured } from "./prisma";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  type?: "TRANSACTIONAL" | "PROMOTIONAL";
  relatedId?: string;
}

function getTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE !== "false";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

function brandEmailLayout(title: string, bodyHtml: string, footerNote?: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#101010;font-family:Helvetica,Arial,sans-serif;color:#F5F1E8;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#101010;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#181818;border:1px solid rgba(200,167,107,0.28);">
          <tr>
            <td style="padding:28px 36px;border-bottom:1px solid rgba(200,167,107,0.2);text-align:center;">
              <div style="font-family:Georgia,serif;font-size:24px;letter-spacing:0.22em;color:#F5F1E8;text-transform:uppercase;">
                ALI'S
              </div>
              <div style="font-size:10px;letter-spacing:0.32em;color:#C8A76B;text-transform:uppercase;margin-top:4px;">
                Hair Salon &bull; Scarborough
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 36px;color:#F5F1E8;font-size:15px;line-height:1.65;">
              <h1 style="margin:0 0 18px;font-family:Georgia,serif;font-weight:400;font-size:26px;color:#FFFFFF;">
                ${title}
              </h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:22px 36px;background-color:#121212;border-top:1px solid rgba(255,255,255,0.08);font-size:12px;line-height:1.6;color:#A8A29A;text-align:center;">
              <div style="color:#C8A76B;letter-spacing:0.1em;text-transform:uppercase;font-size:11px;margin-bottom:6px;">
                ${BUSINESS_INFO.name}
              </div>
              <div>${BUSINESS_INFO.fullAddress}</div>
              <div>Email: <a href="mailto:${BUSINESS_INFO.email}" style="color:#C8A76B;text-decoration:none;">${BUSINESS_INFO.email}</a></div>
              ${footerNote ? `<div style="margin-top:10px;color:#7C7770;">${footerNote}</div>` : ""}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

export async function sendEmail(options: SendEmailOptions): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const from = process.env.EMAIL_FROM || `${BUSINESS_INFO.name} <${BUSINESS_INFO.email}>`;
  const type = options.type || "TRANSACTIONAL";

  // Check promotional opt-in / unsubscribe strictly
  if (type === "PROMOTIONAL" && isDatabaseConfigured()) {
    const pref = await prisma.emailPreference
      .findUnique({ where: { email: options.to.toLowerCase() } })
      .catch(() => null);
    if (!pref || !pref.promotionalOptIn || pref.unsubscribedAt) {
      return { sent: false, skipped: true, error: "Recipient has not opted in to promotional emails." };
    }
  }

  const transporter = getTransporter();
  let status = "QUEUED_NO_SMTP";
  let errorMsg: string | undefined;

  if (transporter) {
    try {
      await transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });
      status = "SENT";
    } catch (err) {
      status = "FAILED";
      errorMsg = err instanceof Error ? err.message : "Email dispatch failed.";
      console.error("[Email] Dispatch failed:", errorMsg);
    }
  }

  if (isDatabaseConfigured()) {
    await prisma.emailLog
      .create({
        data: {
          type,
          recipient: options.to,
          subject: options.subject,
          status,
          error: errorMsg,
          relatedId: options.relatedId,
        },
      })
      .catch(() => {});
  }

  if (status === "SENT") return { sent: true };
  if (status === "QUEUED_NO_SMTP") return { sent: false, skipped: true, error: "SMTP credentials not configured." };
  return { sent: false, error: errorMsg };
}

export async function sendBookingRequestEmails(params: {
  referenceNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  barberName: string;
  preferredDate: string;
  preferredTime: string;
  instructions?: string | null;
  appointmentId: string;
}) {
  const detailsTable = `
    <table width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;background:#101010;border:1px solid rgba(255,255,255,0.08);">
      <tr><td style="padding:10px 14px;color:#A8A29A;border-bottom:1px solid rgba(255,255,255,0.06);">Reference</td><td style="padding:10px 14px;color:#C8A76B;font-weight:bold;border-bottom:1px solid rgba(255,255,255,0.06);">${params.referenceNumber}</td></tr>
      <tr><td style="padding:10px 14px;color:#A8A29A;border-bottom:1px solid rgba(255,255,255,0.06);">Service</td><td style="padding:10px 14px;color:#FFFFFF;border-bottom:1px solid rgba(255,255,255,0.06);">${params.serviceName}</td></tr>
      <tr><td style="padding:10px 14px;color:#A8A29A;border-bottom:1px solid rgba(255,255,255,0.06);">Preferred Barber</td><td style="padding:10px 14px;color:#FFFFFF;border-bottom:1px solid rgba(255,255,255,0.06);">${params.barberName}</td></tr>
      <tr><td style="padding:10px 14px;color:#A8A29A;border-bottom:1px solid rgba(255,255,255,0.06);">Requested Date</td><td style="padding:10px 14px;color:#FFFFFF;border-bottom:1px solid rgba(255,255,255,0.06);">${params.preferredDate}</td></tr>
      <tr><td style="padding:10px 14px;color:#A8A29A;">Requested Time</td><td style="padding:10px 14px;color:#FFFFFF;">${params.preferredTime} (Toronto / ET)</td></tr>
    </table>
  `;

  // 1. Customer acknowledgement (explicitly notes PENDING, NOT auto-confirmed)
  const customerHtml = brandEmailLayout(
    "We Received Your Booking Request",
    `<p>Dear ${params.customerName},</p>
     <p>Thank you for choosing <strong>${BUSINESS_INFO.name}</strong>. Your appointment request has been received and is currently marked as <strong style="color:#C8A76B;">PENDING</strong>.</p>
     <p>Please note that this request is not yet a confirmed appointment. Our team will verify barber availability and send you a confirmation email shortly.</p>
     ${detailsTable}
     ${params.instructions ? `<p style="color:#D6D0C6;"><strong>Your notes:</strong> ${params.instructions}</p>` : ""}
     <p>If you need to update your request, simply reply to this email or write to <a href="mailto:${BUSINESS_INFO.email}" style="color:#C8A76B;">${BUSINESS_INFO.email}</a> referencing <strong>${params.referenceNumber}</strong>.</p>`,
    "Transactional notification regarding your appointment request."
  );

  await sendEmail({
    to: params.customerEmail,
    subject: `Booking Request Received (${params.referenceNumber}) — Ali's Hair Salon`,
    html: customerHtml,
    text: `Thank you ${params.customerName}. Your booking request (${params.referenceNumber}) for ${params.serviceName} on ${params.preferredDate} at ${params.preferredTime} (Toronto) is PENDING review. Our team will confirm availability shortly.`,
    type: "TRANSACTIONAL",
    relatedId: params.appointmentId,
  });

  // 2. Owner notification
  const ownerEmail = process.env.SALON_OWNER_EMAIL || BUSINESS_INFO.email;
  const ownerHtml = brandEmailLayout(
    `New Booking Request: ${params.referenceNumber}`,
    `<p>A new appointment request has been submitted on the website.</p>
     <p><strong>Client:</strong> ${params.customerName}<br/>
        <strong>Email:</strong> ${params.customerEmail}<br/>
        <strong>Phone:</strong> ${params.customerPhone}</p>
     ${detailsTable}
     ${params.instructions ? `<p><strong>Notes:</strong> ${params.instructions}</p>` : ""}
     <p>Please sign in to the Admin Dashboard to confirm, reschedule, or decline this request.</p>`,
    "Internal salon notification."
  );

  await sendEmail({
    to: ownerEmail,
    subject: `[New Request] ${params.referenceNumber} — ${params.customerName} (${params.serviceName})`,
    html: ownerHtml,
    text: `New booking request ${params.referenceNumber} from ${params.customerName} (${params.customerEmail}, ${params.customerPhone}) for ${params.serviceName} with ${params.barberName} on ${params.preferredDate} at ${params.preferredTime}.`,
    type: "TRANSACTIONAL",
    relatedId: params.appointmentId,
  });
}

export async function sendAppointmentStatusEmail(params: {
  referenceNumber: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  barberName: string;
  preferredDate: string;
  preferredTime: string;
  status: "CONFIRMED" | "RESCHEDULED" | "CANCELLED" | "COMPLETED";
  ownerNotes?: string | null;
  appointmentId: string;
}) {
  const headings: Record<typeof params.status, string> = {
    CONFIRMED: "Your Appointment Is Confirmed",
    RESCHEDULED: "Your Appointment Has Been Rescheduled",
    CANCELLED: "Your Appointment Request Was Cancelled",
    COMPLETED: "Thank You for Visiting Ali's Hair Salon",
  };

  const leadCopy: Record<typeof params.status, string> = {
    CONFIRMED: "Our team has verified availability and your appointment is officially confirmed.",
    RESCHEDULED: "We have updated the date or time of your appointment. Please review the details below.",
    CANCELLED: "Your appointment has been cancelled. If you would like to request another time, please book again online.",
    COMPLETED: "We hope you enjoyed your grooming experience at Ali's Hair Salon. We look forward to welcoming you again.",
  };

  const html = brandEmailLayout(
    headings[params.status],
    `<p>Dear ${params.customerName},</p>
     <p>${leadCopy[params.status]}</p>
     <table width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;background:#101010;border:1px solid rgba(255,255,255,0.08);">
       <tr><td style="padding:10px 14px;color:#A8A29A;">Reference</td><td style="padding:10px 14px;color:#C8A76B;">${params.referenceNumber}</td></tr>
       <tr><td style="padding:10px 14px;color:#A8A29A;">Status</td><td style="padding:10px 14px;color:#FFFFFF;font-weight:bold;">${params.status}</td></tr>
       <tr><td style="padding:10px 14px;color:#A8A29A;">Service</td><td style="padding:10px 14px;color:#FFFFFF;">${params.serviceName}</td></tr>
       <tr><td style="padding:10px 14px;color:#A8A29A;">Barber</td><td style="padding:10px 14px;color:#FFFFFF;">${params.barberName}</td></tr>
       <tr><td style="padding:10px 14px;color:#A8A29A;">Date &amp; Time</td><td style="padding:10px 14px;color:#FFFFFF;">${params.preferredDate} at ${params.preferredTime} (Toronto)</td></tr>
     </table>
     ${params.ownerNotes ? `<p><strong>Message from the salon:</strong> ${params.ownerNotes}</p>` : ""}`,
    "Transactional appointment status update."
  );

  return sendEmail({
    to: params.customerEmail,
    subject: `${headings[params.status]} (${params.referenceNumber}) — Ali's Hair Salon`,
    html,
    text: `${headings[params.status]} — Ref ${params.referenceNumber}. ${params.serviceName} with ${params.barberName} on ${params.preferredDate} at ${params.preferredTime} (Toronto).`,
    type: "TRANSACTIONAL",
    relatedId: params.appointmentId,
  });
}

export async function sendOwnerLeadAlertEmail(params: {
  leadId: string;
  fullName: string;
  email: string;
  phone?: string | null;
  subject?: string;
  message?: string | null;
  totalScore: number;
  category: string;
  aiSummary?: string | null;
}) {
  const ownerEmail = process.env.SALON_OWNER_EMAIL || BUSINESS_INFO.email;
  const html = brandEmailLayout(
    `New Lead Received (${params.totalScore}/100)`,
    `<p><strong>Name:</strong> ${params.fullName}<br/>
        <strong>Email:</strong> ${params.email}<br/>
        <strong>Phone:</strong> ${params.phone || "Not provided"}<br/>
        <strong>Category:</strong> ${params.category}<br/>
        <strong>AI Score:</strong> ${params.totalScore} / 100</p>
     ${params.aiSummary ? `<p><strong>AI Summary:</strong> ${params.aiSummary}</p>` : ""}
     ${params.message ? `<p style="padding:14px;background:#101010;border-left:2px solid #C8A76B;">${params.message}</p>` : ""}
     <p>Manage follow-ups inside the Admin Dashboard → Lead Management.</p>`,
    "Internal lead notification."
  );

  return sendEmail({
    to: ownerEmail,
    subject: `[New Lead · ${params.totalScore}/100] ${params.fullName} — ${params.category}`,
    html,
    text: `New lead ${params.fullName} (${params.email}) scored ${params.totalScore}/100 in ${params.category}. ${params.aiSummary || ""}`,
    type: "TRANSACTIONAL",
    relatedId: params.leadId,
  });
}
