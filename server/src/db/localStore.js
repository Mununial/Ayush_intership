import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { slugify } from '../utils/helpers.js';
import { initialCourses, initialInternships, initialSiteSettings, initialSubjects } from './seedData.js';
import { initialPracticeSheets } from './practiceSeedData.js';

const DB_FILE = path.join(env.dataDir, 'preview-db.json');

let memoryDb = null;

function nextId(arr) {
  return arr.reduce((m, x) => Math.max(m, Number(x.id || 0)), 0) + 1;
}

function nowIso() {
  return new Date().toISOString();
}

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function save() {
  fs.mkdirSync(env.dataDir, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(memoryDb, null, 2), 'utf8');
}

function buildInitialPreviewDb() {
  const courses = initialCourses.map((c, idx) => ({
    id: idx + 1,
    ...c,
    created_at: nowIso(),
    updated_at: nowIso(),
  }));

  const courseIdBySlug = new Map(courses.map((c) => [c.slug, c.id]));

  const internships = initialInternships.map((item, idx) => ({
    id: idx + 1,
    ...item,
    created_at: nowIso(),
    updated_at: nowIso(),
  }));

  const subjects = [];
  const modules = [];
  const lessons = [];
  const assignments = [];
  const resources = [];

  let subId = 1;
  let modId = 1;
  let lesId = 1;
  let asgId = 1;
  let resId = 1;

  for (const s of initialSubjects) {
    const currentSubId = subId++;
    subjects.push({
      id: currentSubId,
      slug: s.slug,
      title: s.title,
      course_id: s.courseSlug ? courseIdBySlug.get(s.courseSlug) || null : null,
      description: s.description,
      icon_name: s.icon_name,
      sort_order: s.sort_order,
      is_active: true,
      created_at: nowIso(),
    });

    let modOrder = 1;
    for (const m of s.modules) {
      const currentModId = modId++;
      modules.push({
        id: currentModId,
        subject_id: currentSubId,
        title: m.title,
        description: m.description || '',
        sort_order: modOrder++,
        is_active: true,
        created_at: nowIso(),
      });
      let lesOrder = 1;
      for (const l of m.lessons) {
        lessons.push({
          id: lesId++,
          module_id: currentModId,
          subject_id: currentSubId,
          title: l.title,
          lesson_type: l.lesson_type,
          duration_minutes: l.duration_minutes,
          difficulty: l.difficulty,
          content_markdown: l.content_markdown,
          code_example: l.code_example || '',
          practice_prompt: l.practice_prompt || '',
          external_url: '',
          sort_order: lesOrder++,
          is_active: true,
          created_at: nowIso(),
        });
      }
    }

    for (const a of s.assignments || []) {
      assignments.push({
        id: asgId++,
        subject_id: currentSubId,
        module_id: null,
        title: a.title,
        description: a.description,
        due_date: a.due_date || null,
        max_score: a.max_score || 100,
        is_active: true,
        created_at: nowIso(),
      });
    }

    for (const r of s.resources || []) {
      resources.push({
        id: resId++,
        subject_id: currentSubId,
        module_id: null,
        title: r.title,
        description: r.description || '',
        resource_type: r.resource_type || 'notes',
        file_original_name: '',
        file_stored_name: '',
        external_url: r.external_url || '',
        uploaded_by: null,
        created_at: nowIso(),
      });
    }
  }

  // Dev preview accounts: use .env passwords when provided, otherwise generate ephemeral passwords and print once.
  const adminPwd =
    env.seed.adminPassword && !env.seed.adminPassword.startsWith('CHANGE_ME')
      ? env.seed.adminPassword
      : crypto.randomBytes(9).toString('base64url');
  const studentPwd =
    env.seed.studentPassword && !env.seed.studentPassword.startsWith('CHANGE_ME')
      ? env.seed.studentPassword
      : crypto.randomBytes(9).toString('base64url');

  const users = [
    {
      id: 1,
      full_name: env.seed.adminName,
      email: env.seed.adminEmail.toLowerCase(),
      password_hash: bcrypt.hashSync(adminPwd, 10),
      role: 'admin',
      phone: '+91 99389 14282',
      college: 'Ayush Technologies',
      branch: 'Administration',
      semester: '',
      address: 'Baramunda, Bhubaneswar',
      is_active: true,
      must_change_password: false,
      created_at: nowIso(),
      updated_at: nowIso(),
    },
    {
      id: 2,
      full_name: env.seed.studentName,
      email: env.seed.studentEmail.toLowerCase(),
      password_hash: bcrypt.hashSync(studentPwd, 10),
      role: 'student',
      phone: '+91 90000 00001',
      college: 'Sample Engineering College, Bhubaneswar',
      branch: 'Computer Science & Engineering',
      semester: '6th Semester',
      address: 'Bhubaneswar, Odisha',
      is_active: true,
      must_change_password: false,
      created_at: nowIso(),
      updated_at: nowIso(),
    },
  ];

  console.info('------------------------------------------------------------');
  console.info('[local-preview] Initialized preview database at server/data/preview-db.json');
  if (!env.seed.adminPassword || env.seed.adminPassword.startsWith('CHANGE_ME')) {
    console.info(`[local-preview] Generated Admin Login:   ${env.seed.adminEmail} / ${adminPwd}`);
  }
  if (!env.seed.studentPassword || env.seed.studentPassword.startsWith('CHANGE_ME')) {
    console.info(`[local-preview] Generated Student Login: ${env.seed.studentEmail} / ${studentPwd}`);
  }
  console.info('[local-preview] Configure DB_HOST/DB_USER/DB_PASSWORD/DB_NAME in server/.env for Hostinger MySQL.');
  console.info('------------------------------------------------------------');

  const enrollments = [
    { id: 1, student_id: 2, course_id: 1, status: 'active', enrolled_at: nowIso() },
    { id: 2, student_id: 2, course_id: 4, status: 'active', enrolled_at: nowIso() },
  ];

  const student_lesson_progress = [
    {
      id: 1,
      student_id: 2,
      lesson_id: lessons[0]?.id || 1,
      subject_id: 1,
      status: 'completed',
      time_spent_minutes: 25,
      notes: 'Reviewed semantic landmarks and button vs div rules.',
      completed_at: new Date(Date.now() - 2 * 86400000).toISOString(),
      updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: 2,
      student_id: 2,
      lesson_id: lessons[1]?.id || 2,
      subject_id: 1,
      status: 'completed',
      time_spent_minutes: 30,
      notes: 'Practiced accessible form markup.',
      completed_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 3,
      student_id: 2,
      lesson_id: lessons.find((l) => l.subject_id === 2)?.id || 8,
      subject_id: 2,
      status: 'completed',
      time_spent_minutes: 40,
      notes: 'Solved sliding window examples.',
      completed_at: nowIso(),
      updated_at: nowIso(),
    },
  ];

  const student_targets = [
    {
      id: 1,
      student_id: 2,
      target_type: 'daily',
      title: 'Complete 2 Web Development lessons',
      goal_count: 2,
      current_count: 1,
      target_date: todayDate(),
      is_completed: false,
      created_at: nowIso(),
      updated_at: nowIso(),
    },
    {
      id: 2,
      student_id: 2,
      target_type: 'weekly',
      title: 'Finish 5 DSA practice topics',
      goal_count: 5,
      current_count: 2,
      target_date: todayDate(),
      is_completed: false,
      created_at: nowIso(),
      updated_at: nowIso(),
    },
    {
      id: 3,
      student_id: 2,
      target_type: 'daily',
      title: 'Revise SQL JOIN patterns',
      goal_count: 1,
      current_count: 1,
      target_date: todayDate(),
      is_completed: true,
      created_at: nowIso(),
      updated_at: nowIso(),
    },
  ];

  const learning_history = [
    {
      id: 1,
      student_id: 2,
      subject_id: 1,
      lesson_id: lessons[0]?.id || 1,
      action_type: 'lesson_completed',
      description: 'Completed "Semantic HTML5 & Page Architecture" in Web Development',
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: 2,
      student_id: 2,
      subject_id: 1,
      lesson_id: lessons[1]?.id || 2,
      action_type: 'lesson_completed',
      description: 'Completed "Accessible Forms & Validation Attributes" in Web Development',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 3,
      student_id: 2,
      subject_id: 2,
      lesson_id: lessons.find((l) => l.subject_id === 2)?.id || 8,
      action_type: 'lesson_completed',
      description: 'Completed "Two Pointers & Sliding Window Patterns" in Data Structures & Algorithms',
      created_at: nowIso(),
    },
  ];

  return {
    site_settings: structuredClone(initialSiteSettings),
    users,
    courses,
    internships,
    course_enquiries: [],
    internship_applications: [],
    enrollments,
    subjects,
    modules,
    lessons,
    student_lesson_progress,
    assignments,
    student_assignments: [],
    resources,
    student_targets,
    learning_history,
  };
}

function ensurePracticeData(d) {
  if (d.practice_sheets && d.practice_sheets.length > 0) return;
  const sheets = [];
  const problems = [];
  let sid = 1;
  let pid = 1;
  for (const sh of initialPracticeSheets) {
    const curSid = sid++;
    sheets.push({
      id: curSid,
      slug: sh.slug,
      title: sh.title,
      subtitle: sh.subtitle,
      description: sh.description,
      accent_label: sh.accent_label,
      sort_order: sh.sort_order,
      is_active: true,
      created_at: nowIso(),
    });
    let order = 1;
    for (const p of sh.problems) {
      problems.push({
        id: pid++,
        sheet_id: curSid,
        topic: p.topic,
        day_number: p.day_number || 1,
        title: p.title,
        difficulty: p.difficulty || 'Easy',
        practice_url: p.practice_url || '',
        platform: p.platform || 'LeetCode',
        article_content: p.article_content || '',
        duration_minutes: p.duration_minutes || 20,
        tags: p.tags || [],
        sort_order: order++,
        is_active: true,
        created_at: nowIso(),
      });
    }
  }
  d.practice_sheets = sheets;
  d.practice_problems = problems;
  d.student_practice_progress = d.student_practice_progress || [];
  d.student_roadmaps = d.student_roadmaps || [];
}

function db() {
  if (!memoryDb) {
    if (fs.existsSync(DB_FILE)) {
      memoryDb = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } else {
      memoryDb = buildInitialPreviewDb();
    }
    const hadSheets = Boolean(memoryDb.practice_sheets?.length);
    ensurePracticeData(memoryDb);
    if (!hadSheets || !fs.existsSync(DB_FILE)) save();
  }
  return memoryDb;
}

export const localStore = {
  async ping() {
    db();
    return true;
  },

  async getSiteSettings() {
    return structuredClone(db().site_settings);
  },
  async updateSiteSetting(key, value) {
    db().site_settings[key] = value;
    save();
    return value;
  },

  async getUserByEmail(email) {
    return db().users.find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || null;
  },
  async getUserById(id) {
    return db().users.find((u) => u.id === Number(id)) || null;
  },
  async createUser(data) {
    const d = db();
    const record = {
      id: nextId(d.users),
      full_name: data.full_name,
      email: data.email.toLowerCase(),
      password_hash: data.password_hash,
      role: data.role || 'student',
      phone: data.phone || '',
      college: data.college || '',
      branch: data.branch || '',
      semester: data.semester || '',
      address: data.address || '',
      is_active: data.is_active !== false,
      must_change_password: Boolean(data.must_change_password),
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    d.users.push(record);
    save();
    return record;
  },
  async updateUser(id, patch) {
    const u = db().users.find((x) => x.id === Number(id));
    if (!u) return null;
    for (const [k, v] of Object.entries(patch)) {
      if (v !== undefined) u[k] = k === 'email' ? String(v).toLowerCase() : v;
    }
    u.updated_at = nowIso();
    save();
    return u;
  },
  async listStudents() {
    return db().users.filter((u) => u.role === 'student').sort((a, b) => b.id - a.id);
  },
  async deleteUser(id) {
    const d = db();
    const idx = d.users.findIndex((u) => u.id === Number(id));
    if (idx === -1) return false;
    d.users.splice(idx, 1);
    d.enrollments = d.enrollments.filter((e) => e.student_id !== Number(id));
    d.student_lesson_progress = d.student_lesson_progress.filter((p) => p.student_id !== Number(id));
    d.student_assignments = d.student_assignments.filter((a) => a.student_id !== Number(id));
    d.student_targets = d.student_targets.filter((t) => t.student_id !== Number(id));
    d.learning_history = d.learning_history.filter((h) => h.student_id !== Number(id));
    save();
    return true;
  },

  async listCourses({ includeInactive = false } = {}) {
    return db()
      .courses.filter((c) => includeInactive || c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order || b.id - a.id);
  },
  async getCourseById(id) {
    return db().courses.find((c) => c.id === Number(id)) || null;
  },
  async createCourse(data) {
    const d = db();
    const record = {
      id: nextId(d.courses),
      slug: `${slugify(data.slug || data.title)}-${Date.now().toString(36).slice(-4)}`,
      title: data.title,
      category: data.category,
      mode: data.mode || 'hybrid',
      short_description: data.short_description,
      full_description: data.full_description,
      duration: data.duration,
      level: data.level || 'Beginner to Intermediate',
      fee_display: data.fee_display || 'Contact for Fee Structure',
      syllabus: data.syllabus || [],
      highlights: data.highlights || [],
      is_featured: Boolean(data.is_featured),
      is_active: data.is_active !== false,
      sort_order: Number(data.sort_order || 0),
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    d.courses.push(record);
    save();
    return record;
  },
  async updateCourse(id, data) {
    const c = db().courses.find((x) => x.id === Number(id));
    if (!c) return null;
    Object.assign(c, data, { updated_at: nowIso() });
    save();
    return c;
  },
  async deleteCourse(id) {
    const d = db();
    const idx = d.courses.findIndex((c) => c.id === Number(id));
    if (idx === -1) return false;
    d.courses.splice(idx, 1);
    save();
    return true;
  },

  async listInternships({ includeInactive = false } = {}) {
    return db()
      .internships.filter((i) => includeInactive || i.is_active)
      .sort((a, b) => a.sort_order - b.sort_order || b.id - a.id);
  },
  async getInternshipById(id) {
    return db().internships.find((i) => i.id === Number(id)) || null;
  },
  async createInternship(data) {
    const d = db();
    const record = {
      id: nextId(d.internships),
      slug: `${slugify(data.slug || data.title)}-${Date.now().toString(36).slice(-4)}`,
      title: data.title,
      domain: data.domain,
      description: data.description,
      duration: data.duration,
      eligibility: data.eligibility,
      skills: data.skills || [],
      mode: data.mode || 'On-site / Hybrid',
      note: data.note || '',
      is_active: data.is_active !== false,
      sort_order: Number(data.sort_order || 0),
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    d.internships.push(record);
    save();
    return record;
  },
  async updateInternship(id, data) {
    const item = db().internships.find((x) => x.id === Number(id));
    if (!item) return null;
    Object.assign(item, data, { updated_at: nowIso() });
    save();
    return item;
  },
  async deleteInternship(id) {
    const d = db();
    const idx = d.internships.findIndex((i) => i.id === Number(id));
    if (idx === -1) return false;
    d.internships.splice(idx, 1);
    save();
    return true;
  },

  async createEnquiry(data) {
    const d = db();
    const record = {
      id: nextId(d.course_enquiries),
      course_id: data.course_id || null,
      selected_course_title: data.selected_course_title || '',
      full_name: data.full_name,
      email: data.email,
      mobile: data.mobile,
      address: data.address || '',
      college_name: data.college_name || '',
      current_year_semester: data.current_year_semester || '',
      message: data.message || '',
      enquiry_type: data.enquiry_type || 'course',
      status: 'new',
      admin_notes: '',
      email_sent: Boolean(data.email_sent),
      created_at: nowIso(),
    };
    d.course_enquiries.unshift(record);
    save();
    return record;
  },
  async updateEnquiry(id, patch) {
    const item = db().course_enquiries.find((e) => e.id === Number(id));
    if (!item) return null;
    Object.assign(item, patch);
    save();
    return item;
  },
  async listEnquiries() {
    return [...db().course_enquiries].sort((a, b) => b.id - a.id);
  },
  async deleteEnquiry(id) {
    const d = db();
    const idx = d.course_enquiries.findIndex((e) => e.id === Number(id));
    if (idx === -1) return false;
    d.course_enquiries.splice(idx, 1);
    save();
    return true;
  },

  async createApplication(data) {
    const d = db();
    const record = {
      id: nextId(d.internship_applications),
      internship_id: data.internship_id || null,
      preferred_domain: data.preferred_domain,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone,
      college: data.college,
      branch: data.branch,
      current_semester: data.current_semester,
      resume_original_name: data.resume_original_name || '',
      resume_stored_name: data.resume_stored_name || '',
      resume_mime_type: data.resume_mime_type || '',
      resume_size_bytes: data.resume_size_bytes || 0,
      message: data.message || '',
      status: 'new',
      admin_notes: '',
      email_sent: Boolean(data.email_sent),
      created_at: nowIso(),
    };
    d.internship_applications.unshift(record);
    save();
    return record;
  },
  async getApplicationById(id) {
    return db().internship_applications.find((a) => a.id === Number(id)) || null;
  },
  async updateApplication(id, patch) {
    const item = db().internship_applications.find((a) => a.id === Number(id));
    if (!item) return null;
    Object.assign(item, patch);
    save();
    return item;
  },
  async listApplications() {
    return [...db().internship_applications].sort((a, b) => b.id - a.id);
  },
  async deleteApplication(id) {
    const d = db();
    const idx = d.internship_applications.findIndex((a) => a.id === Number(id));
    if (idx === -1) return false;
    d.internship_applications.splice(idx, 1);
    save();
    return true;
  },

  async listEnrollments(studentId = null) {
    const d = db();
    if (studentId) {
      return d.enrollments
        .filter((e) => e.student_id === Number(studentId))
        .map((e) => {
          const course = d.courses.find((c) => c.id === e.course_id);
          return {
            ...e,
            course_title: course?.title || 'Course',
            category: course?.category || '',
            duration: course?.duration || '',
            mode: course?.mode || '',
          };
        });
    }
    return [...d.enrollments];
  },
  async setStudentEnrollments(studentId, courseIds) {
    const d = db();
    d.enrollments = d.enrollments.filter((e) => e.student_id !== Number(studentId));
    for (const cid of courseIds) {
      d.enrollments.push({
        id: nextId(d.enrollments),
        student_id: Number(studentId),
        course_id: Number(cid),
        status: 'active',
        enrolled_at: nowIso(),
      });
    }
    save();
    return this.listEnrollments(studentId);
  },

  async listSubjects({ includeInactive = false } = {}) {
    return db()
      .subjects.filter((s) => includeInactive || s.is_active)
      .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  },
  async getSubjectById(id) {
    return db().subjects.find((s) => s.id === Number(id)) || null;
  },
  async getSubjectBySlug(slug) {
    return db().subjects.find((s) => s.slug === slug) || null;
  },
  async createSubject(data) {
    const d = db();
    const record = {
      id: nextId(d.subjects),
      slug: slugify(data.slug || data.title),
      title: data.title,
      course_id: data.course_id ? Number(data.course_id) : null,
      description: data.description || '',
      icon_name: data.icon_name || 'BookOpen',
      sort_order: Number(data.sort_order || 0),
      is_active: data.is_active !== false,
      created_at: nowIso(),
    };
    d.subjects.push(record);
    save();
    return record;
  },
  async deleteSubject(id) {
    const d = db();
    const idx = d.subjects.findIndex((s) => s.id === Number(id));
    if (idx === -1) return false;
    d.subjects.splice(idx, 1);
    d.modules = d.modules.filter((m) => m.subject_id !== Number(id));
    d.lessons = d.lessons.filter((l) => l.subject_id !== Number(id));
    d.assignments = d.assignments.filter((a) => a.subject_id !== Number(id));
    d.resources = d.resources.filter((r) => r.subject_id !== Number(id));
    save();
    return true;
  },

  async listModules(subjectId = null) {
    return db()
      .modules.filter((m) => (subjectId ? m.subject_id === Number(subjectId) : true))
      .sort((a, b) => a.subject_id - b.subject_id || a.sort_order - b.sort_order || a.id - b.id);
  },
  async createModule(data) {
    const d = db();
    const record = {
      id: nextId(d.modules),
      subject_id: Number(data.subject_id),
      title: data.title,
      description: data.description || '',
      sort_order: Number(data.sort_order || 0),
      is_active: true,
      created_at: nowIso(),
    };
    d.modules.push(record);
    save();
    return record;
  },
  async deleteModule(id) {
    const d = db();
    const idx = d.modules.findIndex((m) => m.id === Number(id));
    if (idx === -1) return false;
    d.modules.splice(idx, 1);
    d.lessons = d.lessons.filter((l) => l.module_id !== Number(id));
    save();
    return true;
  },

  async listLessons(subjectId = null) {
    return db()
      .lessons.filter((l) => (subjectId ? l.subject_id === Number(subjectId) : true))
      .sort((a, b) => a.subject_id - b.subject_id || a.module_id - b.module_id || a.sort_order - b.sort_order || a.id - b.id);
  },
  async getLessonById(id) {
    return db().lessons.find((l) => l.id === Number(id)) || null;
  },
  async createLesson(data) {
    const d = db();
    const record = {
      id: nextId(d.lessons),
      module_id: Number(data.module_id),
      subject_id: Number(data.subject_id),
      title: data.title,
      lesson_type: data.lesson_type || 'reading',
      duration_minutes: Number(data.duration_minutes || 25),
      difficulty: data.difficulty || 'Beginner',
      content_markdown: data.content_markdown || '',
      code_example: data.code_example || '',
      practice_prompt: data.practice_prompt || '',
      external_url: data.external_url || '',
      sort_order: Number(data.sort_order || 0),
      is_active: true,
      created_at: nowIso(),
    };
    d.lessons.push(record);
    save();
    return record;
  },
  async updateLesson(id, data) {
    const item = db().lessons.find((l) => l.id === Number(id));
    if (!item) return null;
    Object.assign(item, data);
    save();
    return item;
  },
  async deleteLesson(id) {
    const d = db();
    const idx = d.lessons.findIndex((l) => l.id === Number(id));
    if (idx === -1) return false;
    d.lessons.splice(idx, 1);
    d.student_lesson_progress = d.student_lesson_progress.filter((p) => p.lesson_id !== Number(id));
    save();
    return true;
  },

  async listStudentProgress(studentId = null) {
    const rows = db().student_lesson_progress;
    return studentId ? rows.filter((p) => p.student_id === Number(studentId)) : [...rows];
  },
  async upsertLessonProgress({ student_id, lesson_id, subject_id, status, time_spent_minutes = 0, notes = '' }) {
    const d = db();
    let rec = d.student_lesson_progress.find((p) => p.student_id === Number(student_id) && p.lesson_id === Number(lesson_id));
    const completed_at = status === 'completed' ? nowIso() : null;
    if (rec) {
      rec.status = status;
      rec.time_spent_minutes = Math.max(rec.time_spent_minutes || 0, Number(time_spent_minutes || 0));
      if (notes) rec.notes = notes;
      rec.completed_at = completed_at;
      rec.updated_at = nowIso();
    } else {
      rec = {
        id: nextId(d.student_lesson_progress),
        student_id: Number(student_id),
        lesson_id: Number(lesson_id),
        subject_id: Number(subject_id),
        status,
        time_spent_minutes: Number(time_spent_minutes || 0),
        notes: notes || '',
        completed_at,
        updated_at: nowIso(),
      };
      d.student_lesson_progress.push(rec);
    }
    save();
    return rec;
  },

  async listAssignments(subjectId = null) {
    return db()
      .assignments.filter((a) => (subjectId ? a.subject_id === Number(subjectId) : true))
      .sort((a, b) => b.id - a.id);
  },
  async createAssignment(data) {
    const d = db();
    const record = {
      id: nextId(d.assignments),
      subject_id: Number(data.subject_id),
      module_id: data.module_id ? Number(data.module_id) : null,
      title: data.title,
      description: data.description,
      due_date: data.due_date || null,
      max_score: Number(data.max_score || 100),
      is_active: true,
      created_at: nowIso(),
    };
    d.assignments.unshift(record);
    save();
    return record;
  },
  async deleteAssignment(id) {
    const d = db();
    const idx = d.assignments.findIndex((a) => a.id === Number(id));
    if (idx === -1) return false;
    d.assignments.splice(idx, 1);
    d.student_assignments = d.student_assignments.filter((sa) => sa.assignment_id !== Number(id));
    save();
    return true;
  },
  async listStudentAssignments(studentId = null) {
    const rows = db().student_assignments;
    return studentId ? rows.filter((a) => a.student_id === Number(studentId)) : [...rows];
  },
  async upsertStudentAssignment({ student_id, assignment_id, status, submission_text = '', submission_url = '' }) {
    const d = db();
    let rec = d.student_assignments.find(
      (a) => a.student_id === Number(student_id) && a.assignment_id === Number(assignment_id)
    );
    if (rec) {
      rec.status = status;
      rec.submission_text = submission_text;
      rec.submission_url = submission_url;
      if (status === 'submitted') rec.submitted_at = nowIso();
      rec.updated_at = nowIso();
    } else {
      rec = {
        id: nextId(d.student_assignments),
        student_id: Number(student_id),
        assignment_id: Number(assignment_id),
        status,
        submission_text,
        submission_url,
        score: null,
        feedback: '',
        submitted_at: status === 'submitted' ? nowIso() : null,
        updated_at: nowIso(),
      };
      d.student_assignments.push(rec);
    }
    save();
    return rec;
  },

  async listResources(subjectId = null) {
    return db()
      .resources.filter((r) => (subjectId ? r.subject_id === Number(subjectId) : true))
      .sort((a, b) => b.id - a.id);
  },
  async getResourceById(id) {
    return db().resources.find((r) => r.id === Number(id)) || null;
  },
  async createResource(data) {
    const d = db();
    const record = {
      id: nextId(d.resources),
      subject_id: Number(data.subject_id),
      module_id: data.module_id ? Number(data.module_id) : null,
      title: data.title,
      description: data.description || '',
      resource_type: data.resource_type || 'notes',
      file_original_name: data.file_original_name || '',
      file_stored_name: data.file_stored_name || '',
      external_url: data.external_url || '',
      uploaded_by: data.uploaded_by || null,
      created_at: nowIso(),
    };
    d.resources.unshift(record);
    save();
    return record;
  },
  async deleteResource(id) {
    const d = db();
    const idx = d.resources.findIndex((r) => r.id === Number(id));
    if (idx === -1) return false;
    d.resources.splice(idx, 1);
    save();
    return true;
  },

  async listTargets(studentId) {
    return db()
      .student_targets.filter((t) => t.student_id === Number(studentId))
      .sort((a, b) => Number(a.is_completed) - Number(b.is_completed) || b.id - a.id);
  },
  async createTarget(data) {
    const d = db();
    const record = {
      id: nextId(d.student_targets),
      student_id: Number(data.student_id),
      target_type: data.target_type || 'daily',
      title: data.title,
      goal_count: Number(data.goal_count || 1),
      current_count: Number(data.current_count || 0),
      target_date: data.target_date,
      is_completed: Boolean(data.is_completed),
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    d.student_targets.unshift(record);
    save();
    return record;
  },
  async updateTarget(id, studentId, patch) {
    const t = db().student_targets.find((x) => x.id === Number(id) && x.student_id === Number(studentId));
    if (!t) return null;
    Object.assign(t, patch, { updated_at: nowIso() });
    save();
    return t;
  },
  async deleteTarget(id, studentId) {
    const d = db();
    const idx = d.student_targets.findIndex((x) => x.id === Number(id) && x.student_id === Number(studentId));
    if (idx === -1) return false;
    d.student_targets.splice(idx, 1);
    save();
    return true;
  },

  async addHistory({ student_id, subject_id = null, lesson_id = null, action_type, description }) {
    const d = db();
    d.learning_history.unshift({
      id: nextId(d.learning_history),
      student_id: Number(student_id),
      subject_id: subject_id ? Number(subject_id) : null,
      lesson_id: lesson_id ? Number(lesson_id) : null,
      action_type,
      description,
      created_at: nowIso(),
    });
    save();
  },
  async listHistory(studentId, limit = 50) {
    return db()
      .learning_history.filter((h) => h.student_id === Number(studentId))
      .slice(0, Number(limit));
  },

  async listPracticeSheets() {
    return (db().practice_sheets || []).filter((s) => s.is_active).sort((a, b) => a.sort_order - b.sort_order);
  },
  async getPracticeSheetBySlug(slug) {
    return (db().practice_sheets || []).find((s) => s.slug === slug) || null;
  },
  async listPracticeProblems(sheetId = null) {
    return (db().practice_problems || [])
      .filter((p) => p.is_active && (sheetId ? p.sheet_id === Number(sheetId) : true))
      .sort((a, b) => a.sheet_id - b.sheet_id || a.sort_order - b.sort_order || a.id - b.id);
  },
  async getPracticeProblemById(id) {
    return (db().practice_problems || []).find((p) => p.id === Number(id)) || null;
  },
  async createPracticeProblem(data) {
    const d = db();
    const record = {
      id: nextId(d.practice_problems),
      sheet_id: Number(data.sheet_id),
      topic: data.topic,
      day_number: Number(data.day_number || 1),
      title: data.title,
      difficulty: data.difficulty || 'Easy',
      practice_url: data.practice_url || '',
      platform: data.platform || 'LeetCode',
      article_content: data.article_content || '',
      duration_minutes: Number(data.duration_minutes || 20),
      tags: data.tags || [],
      sort_order: Number(data.sort_order || 999),
      is_active: true,
      created_at: nowIso(),
    };
    d.practice_problems.push(record);
    save();
    return record;
  },
  async deletePracticeProblem(id) {
    const d = db();
    const idx = d.practice_problems.findIndex((p) => p.id === Number(id));
    if (idx === -1) return false;
    d.practice_problems.splice(idx, 1);
    d.student_practice_progress = d.student_practice_progress.filter((x) => x.problem_id !== Number(id));
    save();
    return true;
  },
  async listStudentPracticeProgress(studentId = null) {
    const all = db().student_practice_progress || [];
    return studentId ? all.filter((p) => p.student_id === Number(studentId)) : all;
  },
  async upsertPracticeProgress({ student_id, problem_id, is_solved, is_saved, time_spent_seconds, notes }) {
    const d = db();
    let rec = d.student_practice_progress.find(
      (p) => p.student_id === Number(student_id) && p.problem_id === Number(problem_id)
    );
    if (rec) {
      if (is_solved !== undefined) {
        rec.is_solved = Boolean(is_solved);
        rec.solved_at = rec.is_solved ? (rec.solved_at || nowIso()) : null;
      }
      if (is_saved !== undefined) rec.is_saved = Boolean(is_saved);
      if (time_spent_seconds !== undefined) rec.time_spent_seconds = Number(time_spent_seconds);
      if (notes !== undefined) rec.notes = notes;
      rec.updated_at = nowIso();
    } else {
      rec = {
        id: nextId(d.student_practice_progress),
        student_id: Number(student_id),
        problem_id: Number(problem_id),
        is_solved: Boolean(is_solved),
        is_saved: Boolean(is_saved),
        time_spent_seconds: Number(time_spent_seconds || 0),
        notes: notes || '',
        solved_at: is_solved ? nowIso() : null,
        updated_at: nowIso(),
      };
      d.student_practice_progress.push(rec);
    }
    save();
    return rec;
  },
  async getStudentRoadmap(studentId) {
    const rows = (db().student_roadmaps || []).filter((r) => r.student_id === Number(studentId) && r.is_active);
    return rows.length ? rows[rows.length - 1] : null;
  },
  async saveStudentRoadmap({ student_id, title, sheet_slugs, duration_days, daily_target, start_date }) {
    const d = db();
    for (const r of d.student_roadmaps) {
      if (r.student_id === Number(student_id)) r.is_active = false;
    }
    const rec = {
      id: nextId(d.student_roadmaps),
      student_id: Number(student_id),
      title,
      sheet_slugs,
      duration_days: Number(duration_days),
      daily_target: Number(daily_target),
      start_date,
      is_active: true,
      created_at: nowIso(),
    };
    d.student_roadmaps.push(rec);
    save();
    return rec;
  },
};
