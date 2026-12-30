import express from 'express';
import { z } from 'zod';
import { store } from '../db/store.js';
import { validate } from '../middleware/errorHandler.js';
import { uploadResume } from '../middleware/upload.js';
import { asyncHandler } from '../utils/helpers.js';
import { sendCourseEnquiryEmail, sendInternshipApplicationEmail } from '../config/mailer.js';

const router = express.Router();

router.get(
  '/site',
  asyncHandler(async (_req, res) => {
    const settings = await store.getSiteSettings();
    res.json(settings);
  })
);

router.get(
  '/courses',
  asyncHandler(async (req, res) => {
    let courses = await store.listCourses({ includeInactive: false });
    const { category, mode, search } = req.query;
    if (category && category !== 'All') {
      courses = courses.filter((c) => c.category.toLowerCase() === String(category).toLowerCase());
    }
    if (mode && mode !== 'all') {
      courses = courses.filter((c) => c.mode === mode || c.mode === 'hybrid');
    }
    if (search) {
      const q = String(search).toLowerCase();
      courses = courses.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.short_description.toLowerCase().includes(q)
      );
    }
    res.json({ courses });
  })
);

router.get(
  '/courses/:id',
  asyncHandler(async (req, res) => {
    const course = await store.getCourseById(req.params.id);
    if (!course || !course.is_active) {
      return res.status(404).json({ error: 'Course not found.' });
    }
    res.json({ course });
  })
);

router.get(
  '/internships',
  asyncHandler(async (_req, res) => {
    const internships = await store.listInternships({ includeInactive: false });
    res.json({ internships });
  })
);

const enquirySchema = z.object({
  course_id: z.union([z.number(), z.string(), z.null()]).optional(),
  selected_course_title: z.string().max(180).optional().default(''),
  full_name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  mobile: z
    .string()
    .trim()
    .min(8, 'Please enter a valid mobile number.')
    .max(20),
  address: z.string().trim().max(255).optional().default(''),
  college_name: z.string().trim().max(180).optional().default(''),
  current_year_semester: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  enquiry_type: z.enum(['course', 'general', 'callback']).optional().default('course'),
});

router.post(
  '/enquiries',
  validate(enquirySchema),
  asyncHandler(async (req, res) => {
    const data = req.validated;
    if (data.enquiry_type === 'course') {
      if (!data.address) return res.status(400).json({ error: 'Address is required.' });
      if (!data.college_name) return res.status(400).json({ error: 'College name is required.' });
      if (!data.current_year_semester) {
        return res.status(400).json({ error: 'Current year / semester is required.' });
      }
    }

    const courseId = data.course_id ? Number(data.course_id) || null : null;
    let enquiry = await store.createEnquiry({
      ...data,
      course_id: courseId,
      email_sent: false,
    });

    let emailResult = { sent: false };
    try {
      emailResult = await sendCourseEnquiryEmail(enquiry);
      if (emailResult.sent) {
        enquiry = await store.updateEnquiry(enquiry.id, { email_sent: true });
      }
    } catch (mailErr) {
      console.error('[mailer] Failed to send enquiry email:', mailErr.message);
    }

    res.status(201).json({
      message: emailResult.sent
        ? emailResult.thankYouSent
          ? 'Thank you! Your enquiry has been submitted and a confirmation email has been sent to you.'
          : 'Thank you! Your enquiry has been submitted and sent to Ayush Technologies.'
        : 'Thank you! Your enquiry has been saved successfully. Our team will reach out shortly.',
      enquiry: { id: enquiry.id, email_sent: Boolean(enquiry.email_sent) },
      thank_you_sent: Boolean(emailResult.thankYouSent),
      smtp_configured: emailResult.reason !== 'smtp_not_configured',
    });
  })
);

const applicationSchema = z.object({
  internship_id: z.union([z.number(), z.string(), z.null()]).optional(),
  preferred_domain: z.string().trim().min(2, 'Please select a preferred internship domain.').max(160),
  full_name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  phone: z.string().trim().min(8, 'Please enter a valid phone number.').max(20),
  college: z.string().trim().min(2, 'Please enter your college name.').max(180),
  branch: z.string().trim().min(2, 'Please enter your branch.').max(120),
  current_semester: z.string().trim().min(1, 'Please enter your current semester.').max(60),
  message: z.string().trim().max(2000).optional().default(''),
});

router.post(
  '/internships/apply',
  uploadResume.single('resume'),
  asyncHandler(async (req, res) => {
    const parsed = applicationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid application data.' });
    }
    const data = parsed.data;
    const file = req.file;

    let application = await store.createApplication({
      ...data,
      internship_id: data.internship_id ? Number(data.internship_id) || null : null,
      resume_original_name: file?.originalname || '',
      resume_stored_name: file?.filename || '',
      resume_mime_type: file?.mimetype || '',
      resume_size_bytes: file?.size || 0,
      email_sent: false,
    });

    let emailResult = { sent: false };
    try {
      emailResult = await sendInternshipApplicationEmail(application);
      if (emailResult.sent) {
        application = await store.updateApplication(application.id, { email_sent: true });
      }
    } catch (mailErr) {
      console.error('[mailer] Failed to send internship email:', mailErr.message);
    }

    res.status(201).json({
      message: emailResult.sent
        ? emailResult.thankYouSent
          ? 'Application submitted! We have also sent a confirmation email to you.'
          : 'Application submitted and delivered to Ayush Technologies.'
        : 'Application received and recorded successfully. Our team will contact you soon.',
      application: { id: application.id, email_sent: Boolean(application.email_sent) },
      thank_you_sent: Boolean(emailResult.thankYouSent),
      smtp_configured: emailResult.reason !== 'smtp_not_configured',
    });
  })
);

export default router;
