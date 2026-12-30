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
          <td style="padding:10px 14px;border-bottom:1px solid #e0f2fe;font-weight:600;color:#0c4a6e;width:36%;font-size:13px;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e0f2fe;color:#33658a;font-size:13px;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');
}

function wrapEmail(title, subtitle, bodyHtml) {
  return `
  <div style="font-family:Poppins,Arial,sans-serif;background:#f0f9ff;padding:28px 16px;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #bae6fd;border-radius:14px;overflow:hidden;">
      <div style="background:#0ea5e9;padding:24px 26px;border-bottom:4px solid #7dd3fc;">
        <div style="color:#e0f2fe;font-size:11px;letter-spacing:2px;font-weight:600;text-transform:uppercase;">Ayush Technologies • Bhubaneswar</div>
        <h2 style="color:#ffffff;margin:6px 0 0;font-size:20px;font-weight:700;">${escapeHtml(title)}</h2>
        <p style="color:#f0f9ff;margin:4px 0 0;font-size:13px;">${escapeHtml(subtitle)}</p>
      </div>
      <div style="padding:24px 26px;color:#0c4a6e;font-size:14px;line-height:1.6;">
        ${bodyHtml}
      </div>
      <div style="background:#f0f9ff;padding:16px 26px;font-size:11px;color:#33658a;border-top:1px solid #bae6fd;line-height:1.6;">
        <strong style="color:#0c4a6e;">Ayush Technologies</strong><br/>
        BDA Market Complex, Block-A, Baramunda, Bhubaneswar, Odisha 751003<br/>
        Phone / WhatsApp: +91 99389 14282 • Mon – Sat, 10:00 AM – 7:00 PM<br/>
        <a href="https://internship.ayushtechnologies.in/" style="color:#0284c7;text-decoration:none;font-weight:600;">internship.ayushtechnologies.in</a>
        &nbsp;•&nbsp;
        <a href="https://www.instagram.com/ayush_technologies/" style="color:#0284c7;text-decoration:none;font-weight:600;">@ayush_technologies</a>
      </div>
    </div>
  </div>`;
}

function getContactButtonsHtml() {
  return `
    <div style="margin-top:22px;padding-top:18px;border-top:1px solid #e0f2fe;">
      <a href="https://internship.ayushtechnologies.in/login" style="display:inline-block;background:#0ea5e9;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;margin-right:8px;">Open Student Portal</a>
      <a href="https://wa.me/919938914282?text=Hello%20Ayush%20Technologies%2C%20I%20just%20submitted%20my%20enquiry." style="display:inline-block;background:#e0f2fe;color:#0c4a6e;text-decoration:none;font-size:13px;font-weight:700;padding:10px 18px;border-radius:8px;border:1px solid #7dd3fc;">Chat on WhatsApp</a>
    </div>`;
}

export async function sendCourseEnquiryEmail(enquiry) {
  const client = getTransporter();
  if (!client) {
    console.info(`[mailer] SMTP not configured. Enquiry #${enquiry.id} logged locally for ${env.companyEmail}.`);
    return { sent: false, thankYouSent: false, reason: 'smtp_not_configured' };
  }

  const label =
    enquiry.enquiry_type === 'callback'
      ? 'Callback Request'
      : enquiry.enquiry_type === 'general'
      ? 'General Contact Enquiry'
      : 'Course Registration Enquiry';

  const adminHtml = wrapEmail(
    `New ${label}`,
    `Submitted via internship.ayushtechnologies.in`,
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

  const studentHtml = wrapEmail(
    `Thank You, ${enquiry.full_name}!`,
    `We have received your ${label.toLowerCase()}`,
    `<p style="margin:0 0 12px;">Hello <strong>${escapeHtml(enquiry.full_name)}</strong>,</p>
     <p style="margin:0 0 16px;">Thank you for reaching out to <strong>Ayush Technologies</strong>, Baramunda, Bhubaneswar. Our counselling team has received your details and will contact you shortly regarding batch timings and guidance.</p>
     <table style="width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
       ${buildTableRows([
         ['Reference ID', `#${enquiry.id}`],
         ['Request Type', label],
         ['Program', enquiry.selected_course_title || 'General Training Enquiry'],
         ['Mobile', enquiry.mobile],
         ['Fee Policy', 'Enquiry only — no online payment required'],
       ])}
     </table>
     ${getContactButtonsHtml()}`
  );

  const [adminResult, studentResult] = await Promise.allSettled([
    client.sendMail({
      from: env.smtp.from,
      to: env.companyEmail,
      replyTo: enquiry.email,
      subject: `[${label}] ${enquiry.selected_course_title || enquiry.full_name} — Ayush Technologies`,
      html: adminHtml,
    }),
    client.sendMail({
      from: env.smtp.from,
      to: enquiry.email,
      replyTo: env.companyEmail,
      subject: `Thank You for Contacting Ayush Technologies (Ref #${enquiry.id})`,
      html: studentHtml,
    }),
  ]);

  if (adminResult.status === 'rejected') {
    console.error('[mailer] Admin enquiry email failed:', adminResult.reason?.message);
  }
  if (studentResult.status === 'rejected') {
    console.error('[mailer] Student thank-you email failed:', studentResult.reason?.message);
  }

  return {
    sent: adminResult.status === 'fulfilled',
    thankYouSent: studentResult.status === 'fulfilled',
  };
}

export async function sendInternshipApplicationEmail(application) {
  const client = getTransporter();
  if (!client) {
    console.info(`[mailer] SMTP not configured. Internship application #${application.id} logged locally for ${env.companyEmail}.`);
    return { sent: false, thankYouSent: false, reason: 'smtp_not_configured' };
  }

  const adminHtml = wrapEmail(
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

  const studentHtml = wrapEmail(
    `Application Received, ${application.full_name}!`,
    `Ayush Technologies Internship Program — ${application.preferred_domain}`,
    `<p style="margin:0 0 12px;">Hello <strong>${escapeHtml(application.full_name)}</strong>,</p>
     <p style="margin:0 0 16px;">Thank you for applying for our <strong>${escapeHtml(application.preferred_domain)}</strong> internship at <strong>Ayush Technologies</strong>, Baramunda, Bhubaneswar. Our team will review your application and get back to you soon with the next steps.</p>
     <table style="width:100%;border-collapse:collapse;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
       ${buildTableRows([
         ['Application ID', `#${application.id}`],
         ['Preferred Domain', application.preferred_domain],
         ['College', application.college],
         ['Branch & Semester', `${application.branch} • ${application.current_semester}`],
         ['Resume Attached', application.resume_original_name || 'Not uploaded'],
       ])}
     </table>
     <p style="margin:16px 0 0;font-size:13px;color:#374151;">In the meantime, feel free to explore our free DSA, Full Stack, Python, DBMS &amp; Java practice sheets inside the Student Portal.</p>
     ${getContactButtonsHtml()}`
  );

  const attachments = [];
  if (application.resume_stored_name) {
    attachments.push({
      filename: application.resume_original_name || application.resume_stored_name,
      path: path.join(env.uploads.resumesDir, application.resume_stored_name),
    });
  }

  const [adminResult, studentResult] = await Promise.allSettled([
    client.sendMail({
      from: env.smtp.from,
      to: env.companyEmail,
      replyTo: application.email,
      subject: `[Internship Application] ${application.preferred_domain} — ${application.full_name}`,
      html: adminHtml,
      attachments,
    }),
    client.sendMail({
      from: env.smtp.from,
      to: application.email,
      replyTo: env.companyEmail,
      subject: `Thank You for Applying — ${application.preferred_domain} Internship | Ayush Technologies`,
      html: studentHtml,
    }),
  ]);

  if (adminResult.status === 'rejected') {
    console.error('[mailer] Admin internship email failed:', adminResult.reason?.message);
  }
  if (studentResult.status === 'rejected') {
    console.error('[mailer] Student internship thank-you failed:', studentResult.reason?.message);
  }

  return {
    sent: adminResult.status === 'fulfilled',
    thankYouSent: studentResult.status === 'fulfilled',
  };
}

export async function sendWelcomeEmail(user) {
  const client = getTransporter();
  if (!client) {
    return { sent: false, reason: 'smtp_not_configured' };
  }

  const html = wrapEmail(
    `Welcome to Ayush Technologies, ${user.full_name}!`,
    'Your Student Learning & Practice Portal account is ready',
    `<p style="margin:0 0 12px;">Hello <strong>${escapeHtml(user.full_name)}</strong>,</p>
     <p style="margin:0 0 14px;">Thank you for registering on the <strong>Ayush Technologies</strong> Training &amp; Internship Platform. Your student account is now active — start solving curated practice sheets linked directly to LeetCode, build your day-wise roadmap, and track your learning streak.</p>
     <ul style="margin:0 0 16px;padding-left:20px;color:#374151;font-size:13px;line-height:1.8;">
       <li><strong>DSA &amp; DP Sheets</strong> — LeetCode-connected interview patterns</li>
       <li><strong>Full Stack / MERN Sheet</strong> — HTML, CSS, JS, React, Node, Express, MongoDB</li>
       <li><strong>Python, DBMS/SQL &amp; Java Sheets</strong> — Structured day-wise practice</li>
       <li><strong>Day-Wise Roadmap &amp; Streak Calendar</strong> — Track daily consistency</li>
     </ul>
     ${getContactButtonsHtml()}`
  );

  try {
    await client.sendMail({
      from: env.smtp.from,
      to: user.email,
      replyTo: env.companyEmail,
      subject: 'Welcome to Ayush Technologies — Student Portal Ready!',
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error('[mailer] Welcome email failed:', err.message);
    return { sent: false };
  }
}
