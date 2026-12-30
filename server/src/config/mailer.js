import nodemailer from 'nodemailer';
import path from 'path';
import { env } from './env.js';

let transporter = null;

function isSmtpConfigured() {
  return Boolean(
    env.smtp.host &&
      env.smtp.user &&
      env.smtp.password &&
      !env.smtp.password.startsWith('CHANGE_ME')
  );
}

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.password,
      },
    });
  }
  return transporter;
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildTableRows(rows) {
  return rows
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#0a0a0a;width:36%;font-size:13px;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb;color:#374151;font-size:13px;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');
}

function wrapEmail(title, subtitle, bodyHtml) {
  return `
  <div style="font-family:Poppins,Arial,sans-serif;background:#f0f9ff;padding:28px 16px;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #bae6fd;border-radius:12px;overflow:hidden;">
      <div style="background:#0a0a0a;padding:22px 26px;border-bottom:4px solid #38bdf8;">
        <div style="color:#7dd3fc;font-size:11px;letter-spacing:2px;font-weight:600;text-transform:uppercase;">Ayush Technologies • Bhubaneswar</div>
        <h2 style="color:#ffffff;margin:6px 0 0;font-size:20px;font-weight:600;">${escapeHtml(title)}</h2>
        <p style="color:#d1d5db;margin:4px 0 0;font-size:13px;">${escapeHtml(subtitle)}</p>
      </div>
      <div style="padding:22px 26px;">
        ${bodyHtml}
      </div>
      <div style="background:#f8fafc;padding:14px 26px;font-size:11px;color:#6b7280;border-top:1px solid #e5e7eb;">
        BDA Market Complex, Block-A, Baramunda, Bhubaneswar, Odisha 751003 • ayushtechnologies.in
      </div>
    </div>
  </div>`;
}

export async function sendCourseEnquiryEmail(enquiry) {
  const client = getTransporter();
  if (!client) {
    console.info(`[mailer] SMTP not configured. Enquiry #${enquiry.id} logged locally for ${env.companyEmail}.`);
    return { sent: false, reason: 'smtp_not_configured' };
  }

  const label =
    enquiry.enquiry_type === 'callback'
      ? 'Callback Request'
      : enquiry.enquiry_type === 'general'
      ? 'General Contact Enquiry'
      : 'Course Registration Enquiry';

  const html = wrapEmail(
    `New ${label}`,
    `Submitted via ayushtechnologies.in`,
    `<table style="width:100%;border-collapse:collapse;">
      ${buildTableRows([
        ['Enquiry ID', `#${enquiry.id}`],
        ['Type', label],
        ['Selected Course', enquiry.selected_course_title || 'General'],
        ['Full Name', enquiry.full_name],
        ['Email Address', enquiry.email],
        ['Mobile Number', enquiry.mobile],
        ['Address', enquiry.address],
        ['College Name', enquiry.college_name],
        ['Year / Semester', enquiry.current_year_semester],
        ['Message', enquiry.message],
      ])}
    </table>`
  );

  await client.sendMail({
    from: env.smtp.from,
    to: env.companyEmail,
    replyTo: enquiry.email,
    subject: `[${label}] ${enquiry.selected_course_title || enquiry.full_name} — Ayush Technologies`,
    html,
  });

  return { sent: true };
}

export async function sendInternshipApplicationEmail(application) {
  const client = getTransporter();
  if (!client) {
    console.info(`[mailer] SMTP not configured. Internship application #${application.id} logged locally for ${env.companyEmail}.`);
    return { sent: false, reason: 'smtp_not_configured' };
  }

  const html = wrapEmail(
    'New Internship Application',
    `Domain: ${application.preferred_domain}`,
    `<table style="width:100%;border-collapse:collapse;">
      ${buildTableRows([
        ['Application ID', `#${application.id}`],
        ['Preferred Domain', application.preferred_domain],
        ['Full Name', application.full_name],
        ['Email Address', application.email],
        ['Phone Number', application.phone],
        ['College', application.college],
        ['Branch', application.branch],
        ['Current Semester', application.current_semester],
        ['Resume File', application.resume_original_name || 'Not uploaded'],
        ['Message', application.message],
      ])}
    </table>`
  );

  const attachments = [];
  if (application.resume_stored_name) {
    attachments.push({
      filename: application.resume_original_name || application.resume_stored_name,
      path: path.join(env.uploads.resumesDir, application.resume_stored_name),
    });
  }

  await client.sendMail({
    from: env.smtp.from,
    to: env.companyEmail,
    replyTo: application.email,
    subject: `[Internship Application] ${application.preferred_domain} — ${application.full_name}`,
    html,
    attachments,
  });

  return { sent: true };
}
