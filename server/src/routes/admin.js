import express from 'express';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';
import { env } from '../config/env.js';
import { store } from '../db/store.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/errorHandler.js';
import { uploadResource } from '../middleware/upload.js';
import { asyncHandler, stripSensitiveUser } from '../utils/helpers.js';

const router = express.Router();
router.use(requireAuth, requireRole('admin'));

// Overview dashboard
router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [courses, internships, enquiries, applications, students, subjects, lessons, progressRows] =
      await Promise.all([
        store.listCourses({ includeInactive: true }),
        store.listInternships({ includeInactive: true }),
        store.listEnquiries(),
        store.listApplications(),
        store.listStudents(),
        store.listSubjects({ includeInactive: true }),
        store.listLessons(),
        store.listStudentProgress(),
      ]);

    const completedTotal = progressRows.filter((p) => p.status === 'completed').length;
    res.json({
      stats: {
        totalCourses: courses.length,
        activeCourses: courses.filter((c) => c.is_active).length,
        totalInternships: internships.length,
        totalEnquiries: enquiries.length,
        newEnquiries: enquiries.filter((e) => e.status === 'new').length,
        totalApplications: applications.length,
        newApplications: applications.filter((a) => a.status === 'new').length,
        totalStudents: students.length,
        totalSubjects: subjects.length,
        totalLessons: lessons.length,
        lessonsCompletedAll: completedTotal,
      },
      recentEnquiries: enquiries.slice(0, 6),
      recentApplications: applications.slice(0, 6),
    });
  })
);

// Courses CRUD
const courseSchema = z.object({
  title: z.string().trim().min(2).max(180),
  category: z.string().trim().min(2).max(120),
  mode: z.enum(['offline', 'online', 'hybrid']).default('hybrid'),
  short_description: z.string().trim().min(5).max(320),
  full_description: z.string().trim().min(5).max(5000),
  duration: z.string().trim().min(1).max(80),
  level: z.string().trim().max(60).optional().default('Beginner to Intermediate'),
  fee_display: z.string().trim().max(80).optional().default('Contact for Fee Structure'),
  highlights: z.array(z.string()).optional().default([]),
  syllabus: z
    .array(z.object({ module: z.string(), topics: z.array(z.string()) }))
    .optional()
    .default([]),
  is_featured: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
  sort_order: z.number().int().optional().default(0),
});

router.get('/courses', asyncHandler(async (_req, res) => {
  res.json({ courses: await store.listCourses({ includeInactive: true }) });
}));

router.post('/courses', validate(courseSchema), asyncHandler(async (req, res) => {
  const course = await store.createCourse(req.validated);
  res.status(201).json({ course });
}));

router.put('/courses/:id', validate(courseSchema.partial()), asyncHandler(async (req, res) => {
  const course = await store.updateCourse(Number(req.params.id), req.validated);
  if (!course) return res.status(404).json({ error: 'Course not found.' });
  res.json({ course });
}));

router.delete('/courses/:id', asyncHandler(async (req, res) => {
  await store.deleteCourse(Number(req.params.id));
  res.json({ message: 'Course deleted.' });
}));

// Internships CRUD
const internshipSchema = z.object({
  title: z.string().trim().min(2).max(180),
  domain: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(4000),
  duration: z.string().trim().min(1).max(80),
  eligibility: z.string().trim().min(2).max(255),
  skills: z.array(z.string()).optional().default([]),
  mode: z.string().trim().max(60).optional().default('On-site / Hybrid'),
  note: z.string().trim().max(180).optional().default(''),
  is_active: z.boolean().optional().default(true),
  sort_order: z.number().int().optional().default(0),
});

router.get('/internships', asyncHandler(async (_req, res) => {
  res.json({ internships: await store.listInternships({ includeInactive: true }) });
}));

router.post('/internships', validate(internshipSchema), asyncHandler(async (req, res) => {
  const internship = await store.createInternship(req.validated);
  res.status(201).json({ internship });
}));

router.put('/internships/:id', validate(internshipSchema.partial()), asyncHandler(async (req, res) => {
  const internship = await store.updateInternship(Number(req.params.id), req.validated);
  if (!internship) return res.status(404).json({ error: 'Internship not found.' });
  res.json({ internship });
}));

router.delete('/internships/:id', asyncHandler(async (req, res) => {
  await store.deleteInternship(Number(req.params.id));
  res.json({ message: 'Internship deleted.' });
}));

// Enquiries
router.get('/enquiries', asyncHandler(async (_req, res) => {
  res.json({ enquiries: await store.listEnquiries() });
}));

router.patch(
  '/enquiries/:id',
  validate(z.object({ status: z.enum(['new', 'contacted', 'enrolled', 'closed']).optional(), admin_notes: z.string().max(2000).optional() })),
  asyncHandler(async (req, res) => {
    const enquiry = await store.updateEnquiry(Number(req.params.id), req.validated);
    if (!enquiry) return res.status(404).json({ error: 'Enquiry not found.' });
    res.json({ enquiry });
  })
);

router.delete('/enquiries/:id', asyncHandler(async (req, res) => {
  await store.deleteEnquiry(Number(req.params.id));
  res.json({ message: 'Enquiry removed.' });
}));

// Internship Applications + Protected Resume Download
router.get('/applications', asyncHandler(async (_req, res) => {
  res.json({ applications: await store.listApplications() });
}));

router.patch(
  '/applications/:id',
  validate(z.object({ status: z.enum(['new', 'reviewing', 'shortlisted', 'accepted', 'rejected']).optional(), admin_notes: z.string().max(2000).optional() })),
  asyncHandler(async (req, res) => {
    const application = await store.updateApplication(Number(req.params.id), req.validated);
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    res.json({ application });
  })
);

router.get('/applications/:id/resume', asyncHandler(async (req, res) => {
  const application = await store.getApplicationById(Number(req.params.id));
  if (!application || !application.resume_stored_name) {
    return res.status(404).json({ error: 'No resume uploaded for this application.' });
  }
  const safeName = path.basename(application.resume_stored_name);
  const fullPath = path.join(env.uploads.resumesDir, safeName);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'Resume file missing on server.' });
  }
  res.download(fullPath, application.resume_original_name || safeName);
}));

router.delete('/applications/:id', asyncHandler(async (req, res) => {
  await store.deleteApplication(Number(req.params.id));
  res.json({ message: 'Application deleted.' });
}));

// Students & Credential Assignment & Progress Monitoring
router.get(
  '/students',
  asyncHandler(async (_req, res) => {
    const [students, enrollments, lessons, progressRows, courses] = await Promise.all([
      store.listStudents(),
      store.listEnrollments(),
      store.listLessons(),
      store.listStudentProgress(),
      store.listCourses({ includeInactive: true }),
    ]);

    const courseMap = new Map(courses.map((c) => [c.id, c]));
    const totalLessons = lessons.length;

    const data = students.map((s) => {
      const stuEnroll = enrollments
        .filter((e) => e.student_id === s.id)
        .map((e) => ({ course_id: e.course_id, title: courseMap.get(e.course_id)?.title || 'Course' }));
      const completed = progressRows.filter((p) => p.student_id === s.id && p.status === 'completed').length;
      const minutes = progressRows
        .filter((p) => p.student_id === s.id)
        .reduce((acc, p) => acc + Number(p.time_spent_minutes || 0), 0);
      return {
        ...stripSensitiveUser(s),
        enrollments: stuEnroll,
        completedLessons: completed,
        totalLessons,
        progressPercent: totalLessons ? Math.round((completed / totalLessons) * 100) : 0,
        totalMinutes: minutes,
      };
    });

    res.json({ students: data });
  })
);

const createStudentSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(6).max(128),
  phone: z.string().trim().max(30).optional().default(''),
  college: z.string().trim().max(180).optional().default(''),
  branch: z.string().trim().max(120).optional().default(''),
  semester: z.string().trim().max(60).optional().default(''),
  course_ids: z.array(z.number().int()).optional().default([]),
});

router.post(
  '/students',
  validate(createStudentSchema),
  asyncHandler(async (req, res) => {
    const existing = await store.getUserByEmail(req.validated.email);
    if (existing) return res.status(409).json({ error: 'Email already registered.' });
    const password_hash = await bcrypt.hash(req.validated.password, 12);
    const user = await store.createUser({
      ...req.validated,
      password_hash,
      role: 'student',
      is_active: true,
      must_change_password: true,
    });
    if (req.validated.course_ids.length) {
      await store.setStudentEnrollments(user.id, req.validated.course_ids);
    }
    res.status(201).json({ student: stripSensitiveUser(user), message: 'Student account created.' });
  })
);

router.patch(
  '/students/:id',
  validate(
    z.object({
      full_name: z.string().trim().min(2).max(120).optional(),
      is_active: z.boolean().optional(),
      new_password: z.string().min(6).max(128).optional(),
      course_ids: z.array(z.number().int()).optional(),
    })
  ),
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const patch = {};
    if (req.validated.full_name !== undefined) patch.full_name = req.validated.full_name;
    if (req.validated.is_active !== undefined) patch.is_active = req.validated.is_active;
    if (req.validated.new_password) {
      patch.password_hash = await bcrypt.hash(req.validated.new_password, 12);
      patch.must_change_password = true;
    }
    const updated = await store.updateUser(id, patch);
    if (!updated) return res.status(404).json({ error: 'Student not found.' });
    if (req.validated.course_ids !== undefined) {
      await store.setStudentEnrollments(id, req.validated.course_ids);
    }
    res.json({ student: stripSensitiveUser(updated), message: 'Student updated.' });
  })
);

router.delete('/students/:id', asyncHandler(async (req, res) => {
  await store.deleteUser(Number(req.params.id));
  res.json({ message: 'Student account deleted.' });
}));

// LMS Content Management (Subjects, Modules, Lessons, Assignments, Resources)
router.get('/content', asyncHandler(async (_req, res) => {
  const [subjects, modules, lessons, assignments, resources] = await Promise.all([
    store.listSubjects({ includeInactive: true }),
    store.listModules(),
    store.listLessons(),
    store.listAssignments(),
    store.listResources(),
  ]);
  res.json({ subjects, modules, lessons, assignments, resources });
}));

router.post(
  '/subjects',
  validate(z.object({ title: z.string().trim().min(2).max(160), description: z.string().trim().max(320).optional().default(''), icon_name: z.string().optional().default('BookOpen'), course_id: z.number().int().nullable().optional() })),
  asyncHandler(async (req, res) => {
    res.status(201).json({ subject: await store.createSubject(req.validated) });
  })
);

router.delete('/subjects/:id', asyncHandler(async (req, res) => {
  await store.deleteSubject(Number(req.params.id));
  res.json({ message: 'Subject deleted.' });
}));

router.post(
  '/modules',
  validate(z.object({ subject_id: z.number().int(), title: z.string().trim().min(2).max(180), description: z.string().trim().max(320).optional().default(''), sort_order: z.number().int().optional().default(0) })),
  asyncHandler(async (req, res) => {
    res.status(201).json({ module: await store.createModule(req.validated) });
  })
);

router.delete('/modules/:id', asyncHandler(async (req, res) => {
  await store.deleteModule(Number(req.params.id));
  res.json({ message: 'Module deleted.' });
}));

router.post(
  '/lessons',
  validate(
    z.object({
      subject_id: z.number().int(),
      module_id: z.number().int(),
      title: z.string().trim().min(2).max(200),
      lesson_type: z.enum(['reading', 'video', 'practice', 'code']).default('reading'),
      duration_minutes: z.number().int().min(5).max(300).default(25),
      difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Beginner'),
      content_markdown: z.string().trim().min(2),
      code_example: z.string().optional().default(''),
      practice_prompt: z.string().optional().default(''),
      external_url: z.string().optional().default(''),
      sort_order: z.number().int().optional().default(0),
    })
  ),
  asyncHandler(async (req, res) => {
    res.status(201).json({ lesson: await store.createLesson(req.validated) });
  })
);

router.delete('/lessons/:id', asyncHandler(async (req, res) => {
  await store.deleteLesson(Number(req.params.id));
  res.json({ message: 'Lesson deleted.' });
}));

router.post(
  '/assignments',
  validate(
    z.object({
      subject_id: z.number().int(),
      module_id: z.number().int().nullable().optional(),
      title: z.string().trim().min(2).max(200),
      description: z.string().trim().min(5).max(4000),
      due_date: z.string().optional().nullable(),
      max_score: z.number().int().min(1).max(1000).optional().default(100),
    })
  ),
  asyncHandler(async (req, res) => {
    res.status(201).json({ assignment: await store.createAssignment(req.validated) });
  })
);

router.delete('/assignments/:id', asyncHandler(async (req, res) => {
  await store.deleteAssignment(Number(req.params.id));
  res.json({ message: 'Assignment deleted.' });
}));

router.post(
  '/resources',
  uploadResource.single('file'),
  asyncHandler(async (req, res) => {
    const subjectId = Number(req.body.subject_id);
    const title = String(req.body.title || '').trim();
    if (!subjectId || !title) {
      return res.status(400).json({ error: 'Subject and title are required.' });
    }
    const resource = await store.createResource({
      subject_id: subjectId,
      module_id: req.body.module_id ? Number(req.body.module_id) : null,
      title,
      description: String(req.body.description || '').trim(),
      resource_type: req.body.resource_type || (req.file ? 'pdf' : 'link'),
      file_original_name: req.file?.originalname || '',
      file_stored_name: req.file?.filename || '',
      external_url: String(req.body.external_url || '').trim(),
      uploaded_by: req.user.id,
    });
    res.status(201).json({ resource });
  })
);

router.delete('/resources/:id', asyncHandler(async (req, res) => {
  await store.deleteResource(Number(req.params.id));
  res.json({ message: 'Resource deleted.' });
}));

// Admin Practice Sheets & Problems CRUD
router.get('/sheets', asyncHandler(async (_req, res) => {
  const [sheets, problems] = await Promise.all([
    store.listPracticeSheets(),
    store.listPracticeProblems(),
  ]);
  res.json({ sheets, problems });
}));

router.post(
  '/problems',
  validate(
    z.object({
      sheet_id: z.number().int(),
      topic: z.string().trim().min(2).max(180),
      day_number: z.number().int().min(1).max(365).optional().default(1),
      title: z.string().trim().min(2).max(240),
      difficulty: z.enum(['Easy', 'Medium', 'Hard']).default('Easy'),
      practice_url: z.string().trim().max(500).optional().default(''),
      platform: z.string().trim().max(60).optional().default('LeetCode'),
      article_content: z.string().max(4000).optional().default(''),
      duration_minutes: z.number().int().min(5).max(180).optional().default(20),
      tags: z.array(z.string()).optional().default([]),
    })
  ),
  asyncHandler(async (req, res) => {
    const problem = await store.createPracticeProblem(req.validated);
    res.status(201).json({ problem });
  })
);

router.delete('/problems/:id', asyncHandler(async (req, res) => {
  await store.deletePracticeProblem(Number(req.params.id));
  res.json({ message: 'Problem deleted.' });
}));

// Site Settings (company info, stats, trainers, infrastructure)
router.get('/settings', asyncHandler(async (_req, res) => {
  res.json(await store.getSiteSettings());
}));

router.put(
  '/settings/:key',
  asyncHandler(async (req, res) => {
    const allowedKeys = new Set(['company', 'stats', 'trainers', 'infrastructure']);
    if (!allowedKeys.has(req.params.key)) {
      return res.status(400).json({ error: 'Invalid settings key.' });
    }
    const saved = await store.updateSiteSetting(req.params.key, req.body);
    res.json({ key: req.params.key, value: saved, message: 'Site settings saved.' });
  })
);

export default router;
