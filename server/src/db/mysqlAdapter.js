import mysql from 'mysql2/promise';
import { env } from '../config/env.js';
import { safeJsonParse, slugify } from '../utils/helpers.js';

let pool = null;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ssl: env.db.ssl ? { rejectUnauthorized: false } : undefined,
      timezone: 'Z',
    });
  }
  return pool;
}

const mapCourse = (r) =>
  r
    ? {
        ...r,
        is_featured: Boolean(r.is_featured),
        is_active: Boolean(r.is_active),
        syllabus: safeJsonParse(r.syllabus_json, []),
        highlights: safeJsonParse(r.highlights_json, []),
      }
    : null;

const mapInternship = (r) =>
  r
    ? {
        ...r,
        is_active: Boolean(r.is_active),
        skills: safeJsonParse(r.skills_json, []),
      }
    : null;

const mapTarget = (r) => (r ? { ...r, is_completed: Boolean(r.is_completed) } : null);

export const mysqlStore = {
  async ping() {
    const [rows] = await getPool().query('SELECT 1 AS ok');
    return rows[0]?.ok === 1;
  },

  // --- Site Settings ---
  async getSiteSettings() {
    const [rows] = await getPool().query('SELECT setting_key, setting_value_json FROM site_settings');
    const out = {};
    for (const r of rows) out[r.setting_key] = safeJsonParse(r.setting_value_json, {});
    return out;
  },
  async updateSiteSetting(key, value) {
    await getPool().execute(
      `INSERT INTO site_settings (setting_key, setting_value_json) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value_json = VALUES(setting_value_json)`,
      [key, JSON.stringify(value)]
    );
    return value;
  },

  // --- Users ---
  async getUserByEmail(email) {
    const [rows] = await getPool().execute('SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1', [email]);
    return rows[0] || null;
  },
  async getUserById(id) {
    const [rows] = await getPool().execute('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },
  async createUser(data) {
    const [res] = await getPool().execute(
      `INSERT INTO users (full_name, email, password_hash, role, phone, college, branch, semester, address, is_active, must_change_password)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.full_name,
        data.email.toLowerCase(),
        data.password_hash,
        data.role || 'student',
        data.phone || '',
        data.college || '',
        data.branch || '',
        data.semester || '',
        data.address || '',
        data.is_active === false ? 0 : 1,
        data.must_change_password ? 1 : 0,
      ]
    );
    return this.getUserById(res.insertId);
  },
  async updateUser(id, patch) {
    const allowed = [
      'full_name',
      'email',
      'password_hash',
      'role',
      'phone',
      'college',
      'branch',
      'semester',
      'address',
      'is_active',
      'must_change_password',
    ];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (patch[key] !== undefined) {
        sets.push(`${key} = ?`);
        if (key === 'is_active' || key === 'must_change_password') params.push(patch[key] ? 1 : 0);
        else if (key === 'email') params.push(String(patch[key]).toLowerCase());
        else params.push(patch[key]);
      }
    }
    if (!sets.length) return this.getUserById(id);
    params.push(id);
    await getPool().execute(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, params);
    return this.getUserById(id);
  },
  async listStudents() {
    const [rows] = await getPool().query(
      "SELECT * FROM users WHERE role = 'student' ORDER BY created_at DESC"
    );
    return rows;
  },
  async deleteUser(id) {
    const [res] = await getPool().execute('DELETE FROM users WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  // --- Courses ---
  async listCourses({ includeInactive = false } = {}) {
    const sql = includeInactive
      ? 'SELECT * FROM courses ORDER BY sort_order ASC, id DESC'
      : 'SELECT * FROM courses WHERE is_active = 1 ORDER BY sort_order ASC, id DESC';
    const [rows] = await getPool().query(sql);
    return rows.map(mapCourse);
  },
  async getCourseById(id) {
    const [rows] = await getPool().execute('SELECT * FROM courses WHERE id = ? LIMIT 1', [id]);
    return mapCourse(rows[0]);
  },
  async createCourse(data) {
    const slug = `${slugify(data.slug || data.title)}-${Date.now().toString(36).slice(-4)}`;
    const [res] = await getPool().execute(
      `INSERT INTO courses (slug, title, category, mode, short_description, full_description, duration, level, fee_display, syllabus_json, highlights_json, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        data.title,
        data.category,
        data.mode || 'hybrid',
        data.short_description,
        data.full_description,
        data.duration,
        data.level || 'Beginner to Intermediate',
        data.fee_display || 'Contact for Fee Structure',
        JSON.stringify(data.syllabus || []),
        JSON.stringify(data.highlights || []),
        data.is_featured ? 1 : 0,
        data.is_active === false ? 0 : 1,
        Number(data.sort_order || 0),
      ]
    );
    return this.getCourseById(res.insertId);
  },
  async updateCourse(id, data) {
    const sets = [];
    const params = [];
    const map = {
      title: 'title',
      category: 'category',
      mode: 'mode',
      short_description: 'short_description',
      full_description: 'full_description',
      duration: 'duration',
      level: 'level',
      fee_display: 'fee_display',
      sort_order: 'sort_order',
    };
    for (const [k, col] of Object.entries(map)) {
      if (data[k] !== undefined) {
        sets.push(`${col} = ?`);
        params.push(data[k]);
      }
    }
    if (data.syllabus !== undefined) {
      sets.push('syllabus_json = ?');
      params.push(JSON.stringify(data.syllabus));
    }
    if (data.highlights !== undefined) {
      sets.push('highlights_json = ?');
      params.push(JSON.stringify(data.highlights));
    }
    if (data.is_featured !== undefined) {
      sets.push('is_featured = ?');
      params.push(data.is_featured ? 1 : 0);
    }
    if (data.is_active !== undefined) {
      sets.push('is_active = ?');
      params.push(data.is_active ? 1 : 0);
    }
    if (!sets.length) return this.getCourseById(id);
    params.push(id);
    await getPool().execute(`UPDATE courses SET ${sets.join(', ')} WHERE id = ?`, params);
    return this.getCourseById(id);
  },
  async deleteCourse(id) {
    const [res] = await getPool().execute('DELETE FROM courses WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  // --- Internships ---
  async listInternships({ includeInactive = false } = {}) {
    const sql = includeInactive
      ? 'SELECT * FROM internships ORDER BY sort_order ASC, id DESC'
      : 'SELECT * FROM internships WHERE is_active = 1 ORDER BY sort_order ASC, id DESC';
    const [rows] = await getPool().query(sql);
    return rows.map(mapInternship);
  },
  async getInternshipById(id) {
    const [rows] = await getPool().execute('SELECT * FROM internships WHERE id = ? LIMIT 1', [id]);
    return mapInternship(rows[0]);
  },
  async createInternship(data) {
    const slug = `${slugify(data.slug || data.title)}-${Date.now().toString(36).slice(-4)}`;
    const [res] = await getPool().execute(
      `INSERT INTO internships (slug, title, domain, description, duration, eligibility, skills_json, mode, note, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        data.title,
        data.domain,
        data.description,
        data.duration,
        data.eligibility,
        JSON.stringify(data.skills || []),
        data.mode || 'On-site / Hybrid',
        data.note || '',
        data.is_active === false ? 0 : 1,
        Number(data.sort_order || 0),
      ]
    );
    return this.getInternshipById(res.insertId);
  },
  async updateInternship(id, data) {
    const sets = [];
    const params = [];
    for (const k of ['title', 'domain', 'description', 'duration', 'eligibility', 'mode', 'note', 'sort_order']) {
      if (data[k] !== undefined) {
        sets.push(`${k} = ?`);
        params.push(data[k]);
      }
    }
    if (data.skills !== undefined) {
      sets.push('skills_json = ?');
      params.push(JSON.stringify(data.skills));
    }
    if (data.is_active !== undefined) {
      sets.push('is_active = ?');
      params.push(data.is_active ? 1 : 0);
    }
    if (!sets.length) return this.getInternshipById(id);
    params.push(id);
    await getPool().execute(`UPDATE internships SET ${sets.join(', ')} WHERE id = ?`, params);
    return this.getInternshipById(id);
  },
  async deleteInternship(id) {
    const [res] = await getPool().execute('DELETE FROM internships WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  // --- Enquiries ---
  async createEnquiry(data) {
    const [res] = await getPool().execute(
      `INSERT INTO course_enquiries (course_id, selected_course_title, full_name, email, mobile, address, college_name, current_year_semester, message, enquiry_type, status, email_sent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      [
        data.course_id || null,
        data.selected_course_title || '',
        data.full_name,
        data.email,
        data.mobile,
        data.address || '',
        data.college_name || '',
        data.current_year_semester || '',
        data.message || '',
        data.enquiry_type || 'course',
        data.email_sent ? 1 : 0,
      ]
    );
    const [rows] = await getPool().execute('SELECT * FROM course_enquiries WHERE id = ?', [res.insertId]);
    return rows[0];
  },
  async updateEnquiry(id, patch) {
    const sets = [];
    const params = [];
    for (const k of ['status', 'admin_notes', 'email_sent']) {
      if (patch[k] !== undefined) {
        sets.push(`${k} = ?`);
        params.push(k === 'email_sent' ? (patch[k] ? 1 : 0) : patch[k]);
      }
    }
    if (sets.length) {
      params.push(id);
      await getPool().execute(`UPDATE course_enquiries SET ${sets.join(', ')} WHERE id = ?`, params);
    }
    const [rows] = await getPool().execute('SELECT * FROM course_enquiries WHERE id = ?', [id]);
    return rows[0] || null;
  },
  async listEnquiries() {
    const [rows] = await getPool().query('SELECT * FROM course_enquiries ORDER BY created_at DESC');
    return rows;
  },
  async deleteEnquiry(id) {
    const [res] = await getPool().execute('DELETE FROM course_enquiries WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  // --- Internship Applications ---
  async createApplication(data) {
    const [res] = await getPool().execute(
      `INSERT INTO internship_applications (internship_id, preferred_domain, full_name, email, phone, college, branch, current_semester, resume_original_name, resume_stored_name, resume_mime_type, resume_size_bytes, message, status, email_sent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      [
        data.internship_id || null,
        data.preferred_domain,
        data.full_name,
        data.email,
        data.phone,
        data.college,
        data.branch,
        data.current_semester,
        data.resume_original_name || '',
        data.resume_stored_name || '',
        data.resume_mime_type || '',
        data.resume_size_bytes || 0,
        data.message || '',
        data.email_sent ? 1 : 0,
      ]
    );
    const [rows] = await getPool().execute('SELECT * FROM internship_applications WHERE id = ?', [res.insertId]);
    return rows[0];
  },
  async getApplicationById(id) {
    const [rows] = await getPool().execute('SELECT * FROM internship_applications WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },
  async updateApplication(id, patch) {
    const sets = [];
    const params = [];
    for (const k of ['status', 'admin_notes', 'email_sent']) {
      if (patch[k] !== undefined) {
        sets.push(`${k} = ?`);
        params.push(k === 'email_sent' ? (patch[k] ? 1 : 0) : patch[k]);
      }
    }
    if (sets.length) {
      params.push(id);
      await getPool().execute(`UPDATE internship_applications SET ${sets.join(', ')} WHERE id = ?`, params);
    }
    return this.getApplicationById(id);
  },
  async listApplications() {
    const [rows] = await getPool().query('SELECT * FROM internship_applications ORDER BY created_at DESC');
    return rows;
  },
  async deleteApplication(id) {
    const [res] = await getPool().execute('DELETE FROM internship_applications WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  // --- Enrollments ---
  async listEnrollments(studentId = null) {
    if (studentId) {
      const [rows] = await getPool().execute(
        `SELECT e.*, c.title AS course_title, c.category, c.duration, c.mode
         FROM enrollments e JOIN courses c ON c.id = e.course_id
         WHERE e.student_id = ? ORDER BY e.enrolled_at DESC`,
        [studentId]
      );
      return rows;
    }
    const [rows] = await getPool().query('SELECT * FROM enrollments');
    return rows;
  },
  async setStudentEnrollments(studentId, courseIds) {
    const conn = await getPool().getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute('DELETE FROM enrollments WHERE student_id = ?', [studentId]);
      for (const cid of courseIds) {
        await conn.execute(
          'INSERT INTO enrollments (student_id, course_id, status) VALUES (?, ?, "active")',
          [studentId, Number(cid)]
        );
      }
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
    return this.listEnrollments(studentId);
  },

  // --- LMS Subjects / Modules / Lessons / Resources / Assignments ---
  async listSubjects({ includeInactive = false } = {}) {
    const sql = includeInactive
      ? 'SELECT * FROM subjects ORDER BY sort_order ASC, id ASC'
      : 'SELECT * FROM subjects WHERE is_active = 1 ORDER BY sort_order ASC, id ASC';
    const [rows] = await getPool().query(sql);
    return rows.map((r) => ({ ...r, is_active: Boolean(r.is_active) }));
  },
  async getSubjectById(id) {
    const [rows] = await getPool().execute('SELECT * FROM subjects WHERE id = ? LIMIT 1', [id]);
    return rows[0] ? { ...rows[0], is_active: Boolean(rows[0].is_active) } : null;
  },
  async getSubjectBySlug(slug) {
    const [rows] = await getPool().execute('SELECT * FROM subjects WHERE slug = ? LIMIT 1', [slug]);
    return rows[0] ? { ...rows[0], is_active: Boolean(rows[0].is_active) } : null;
  },
  async createSubject(data) {
    const slug = `${slugify(data.slug || data.title)}`;
    const [res] = await getPool().execute(
      `INSERT INTO subjects (slug, title, course_id, description, icon_name, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [slug, data.title, data.course_id || null, data.description || '', data.icon_name || 'BookOpen', Number(data.sort_order || 0), data.is_active === false ? 0 : 1]
    );
    return this.getSubjectById(res.insertId);
  },
  async deleteSubject(id) {
    const [res] = await getPool().execute('DELETE FROM subjects WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  async listModules(subjectId = null) {
    if (subjectId) {
      const [rows] = await getPool().execute(
        'SELECT * FROM modules WHERE subject_id = ? ORDER BY sort_order ASC, id ASC',
        [subjectId]
      );
      return rows;
    }
    const [rows] = await getPool().query('SELECT * FROM modules ORDER BY subject_id ASC, sort_order ASC, id ASC');
    return rows;
  },
  async createModule(data) {
    const [res] = await getPool().execute(
      'INSERT INTO modules (subject_id, title, description, sort_order, is_active) VALUES (?, ?, ?, ?, 1)',
      [Number(data.subject_id), data.title, data.description || '', Number(data.sort_order || 0)]
    );
    const [rows] = await getPool().execute('SELECT * FROM modules WHERE id = ?', [res.insertId]);
    return rows[0];
  },
  async deleteModule(id) {
    const [res] = await getPool().execute('DELETE FROM modules WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  async listLessons(subjectId = null) {
    if (subjectId) {
      const [rows] = await getPool().execute(
        'SELECT * FROM lessons WHERE subject_id = ? ORDER BY sort_order ASC, id ASC',
        [subjectId]
      );
      return rows;
    }
    const [rows] = await getPool().query('SELECT * FROM lessons ORDER BY subject_id ASC, module_id ASC, sort_order ASC, id ASC');
    return rows;
  },
  async getLessonById(id) {
    const [rows] = await getPool().execute('SELECT * FROM lessons WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },
  async createLesson(data) {
    const [res] = await getPool().execute(
      `INSERT INTO lessons (module_id, subject_id, title, lesson_type, duration_minutes, difficulty, content_markdown, code_example, practice_prompt, external_url, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        Number(data.module_id),
        Number(data.subject_id),
        data.title,
        data.lesson_type || 'reading',
        Number(data.duration_minutes || 25),
        data.difficulty || 'Beginner',
        data.content_markdown || '',
        data.code_example || '',
        data.practice_prompt || '',
        data.external_url || '',
        Number(data.sort_order || 0),
      ]
    );
    return this.getLessonById(res.insertId);
  },
  async updateLesson(id, data) {
    const sets = [];
    const params = [];
    for (const k of ['title', 'lesson_type', 'duration_minutes', 'difficulty', 'content_markdown', 'code_example', 'practice_prompt', 'external_url', 'sort_order']) {
      if (data[k] !== undefined) {
        sets.push(`${k} = ?`);
        params.push(data[k]);
      }
    }
    if (!sets.length) return this.getLessonById(id);
    params.push(id);
    await getPool().execute(`UPDATE lessons SET ${sets.join(', ')} WHERE id = ?`, params);
    return this.getLessonById(id);
  },
  async deleteLesson(id) {
    const [res] = await getPool().execute('DELETE FROM lessons WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  // --- Progress ---
  async listStudentProgress(studentId = null) {
    if (studentId) {
      const [rows] = await getPool().execute(
        'SELECT * FROM student_lesson_progress WHERE student_id = ?',
        [studentId]
      );
      return rows;
    }
    const [rows] = await getPool().query('SELECT * FROM student_lesson_progress');
    return rows;
  },
  async upsertLessonProgress({ student_id, lesson_id, subject_id, status, time_spent_minutes = 0, notes = '' }) {
    const completedAt = status === 'completed' ? new Date() : null;
    await getPool().execute(
      `INSERT INTO student_lesson_progress (student_id, lesson_id, subject_id, status, time_spent_minutes, notes, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         status = VALUES(status),
         time_spent_minutes = GREATEST(time_spent_minutes, VALUES(time_spent_minutes)),
         notes = COALESCE(NULLIF(VALUES(notes), ''), notes),
         completed_at = VALUES(completed_at)`,
      [student_id, lesson_id, subject_id, status, time_spent_minutes, notes, completedAt]
    );
    const [rows] = await getPool().execute(
      'SELECT * FROM student_lesson_progress WHERE student_id = ? AND lesson_id = ?',
      [student_id, lesson_id]
    );
    return rows[0];
  },

  // --- Assignments ---
  async listAssignments(subjectId = null) {
    if (subjectId) {
      const [rows] = await getPool().execute(
        'SELECT * FROM assignments WHERE subject_id = ? ORDER BY created_at DESC',
        [subjectId]
      );
      return rows;
    }
    const [rows] = await getPool().query('SELECT * FROM assignments ORDER BY created_at DESC');
    return rows;
  },
  async createAssignment(data) {
    const [res] = await getPool().execute(
      'INSERT INTO assignments (subject_id, module_id, title, description, due_date, max_score, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [Number(data.subject_id), data.module_id ? Number(data.module_id) : null, data.title, data.description, data.due_date || null, Number(data.max_score || 100)]
    );
    const [rows] = await getPool().execute('SELECT * FROM assignments WHERE id = ?', [res.insertId]);
    return rows[0];
  },
  async deleteAssignment(id) {
    const [res] = await getPool().execute('DELETE FROM assignments WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },
  async listStudentAssignments(studentId = null) {
    if (studentId) {
      const [rows] = await getPool().execute('SELECT * FROM student_assignments WHERE student_id = ?', [studentId]);
      return rows;
    }
    const [rows] = await getPool().query('SELECT * FROM student_assignments');
    return rows;
  },
  async upsertStudentAssignment({ student_id, assignment_id, status, submission_text = '', submission_url = '' }) {
    const submittedAt = status === 'submitted' ? new Date() : null;
    await getPool().execute(
      `INSERT INTO student_assignments (student_id, assignment_id, status, submission_text, submission_url, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         status = VALUES(status),
         submission_text = VALUES(submission_text),
         submission_url = VALUES(submission_url),
         submitted_at = COALESCE(VALUES(submitted_at), submitted_at)`,
      [student_id, assignment_id, status, submission_text, submission_url, submittedAt]
    );
    const [rows] = await getPool().execute(
      'SELECT * FROM student_assignments WHERE student_id = ? AND assignment_id = ?',
      [student_id, assignment_id]
    );
    return rows[0];
  },

  // --- Resources ---
  async listResources(subjectId = null) {
    if (subjectId) {
      const [rows] = await getPool().execute(
        'SELECT * FROM resources WHERE subject_id = ? ORDER BY created_at DESC',
        [subjectId]
      );
      return rows;
    }
    const [rows] = await getPool().query('SELECT * FROM resources ORDER BY created_at DESC');
    return rows;
  },
  async getResourceById(id) {
    const [rows] = await getPool().execute('SELECT * FROM resources WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  },
  async createResource(data) {
    const [res] = await getPool().execute(
      `INSERT INTO resources (subject_id, module_id, title, description, resource_type, file_original_name, file_stored_name, external_url, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(data.subject_id),
        data.module_id ? Number(data.module_id) : null,
        data.title,
        data.description || '',
        data.resource_type || 'notes',
        data.file_original_name || '',
        data.file_stored_name || '',
        data.external_url || '',
        data.uploaded_by || null,
      ]
    );
    return this.getResourceById(res.insertId);
  },
  async deleteResource(id) {
    const [res] = await getPool().execute('DELETE FROM resources WHERE id = ?', [id]);
    return res.affectedRows > 0;
  },

  // --- Targets ---
  async listTargets(studentId) {
    const [rows] = await getPool().execute(
      'SELECT * FROM student_targets WHERE student_id = ? ORDER BY is_completed ASC, target_date ASC, id DESC',
      [studentId]
    );
    return rows.map(mapTarget);
  },
  async createTarget(data) {
    const [res] = await getPool().execute(
      `INSERT INTO student_targets (student_id, target_type, title, goal_count, current_count, target_date, is_completed)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(data.student_id),
        data.target_type || 'daily',
        data.title,
        Number(data.goal_count || 1),
        Number(data.current_count || 0),
        data.target_date,
        data.is_completed ? 1 : 0,
      ]
    );
    const [rows] = await getPool().execute('SELECT * FROM student_targets WHERE id = ?', [res.insertId]);
    return mapTarget(rows[0]);
  },
  async updateTarget(id, studentId, patch) {
    const sets = [];
    const params = [];
    for (const k of ['title', 'target_type', 'goal_count', 'current_count', 'target_date']) {
      if (patch[k] !== undefined) {
        sets.push(`${k} = ?`);
        params.push(patch[k]);
      }
    }
    if (patch.is_completed !== undefined) {
      sets.push('is_completed = ?');
      params.push(patch.is_completed ? 1 : 0);
    }
    if (!sets.length) return null;
    params.push(id, studentId);
    await getPool().execute(
      `UPDATE student_targets SET ${sets.join(', ')} WHERE id = ? AND student_id = ?`,
      params
    );
    const [rows] = await getPool().execute(
      'SELECT * FROM student_targets WHERE id = ? AND student_id = ?',
      [id, studentId]
    );
    return mapTarget(rows[0]);
  },
  async deleteTarget(id, studentId) {
    const [res] = await getPool().execute(
      'DELETE FROM student_targets WHERE id = ? AND student_id = ?',
      [id, studentId]
    );
    return res.affectedRows > 0;
  },

  // --- Learning History ---
  async addHistory({ student_id, subject_id = null, lesson_id = null, action_type, description }) {
    await getPool().execute(
      'INSERT INTO learning_history (student_id, subject_id, lesson_id, action_type, description) VALUES (?, ?, ?, ?, ?)',
      [student_id, subject_id, lesson_id, action_type, description]
    );
  },
  async listHistory(studentId, limit = 50) {
    const [rows] = await getPool().execute(
      'SELECT * FROM learning_history WHERE student_id = ? ORDER BY created_at DESC LIMIT ?',
      [studentId, Number(limit)]
    );
    return rows;
  },

  // --- Practice Sheets, Problems, Progress & Day-Wise Roadmap ---
  async listPracticeSheets() {
    const [rows] = await getPool().query(
      'SELECT * FROM practice_sheets WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
    );
    return rows.map((r) => ({ ...r, is_active: Boolean(r.is_active) }));
  },
  async getPracticeSheetBySlug(slug) {
    const [rows] = await getPool().execute(
      'SELECT * FROM practice_sheets WHERE slug = ? LIMIT 1',
      [slug]
    );
    return rows[0] ? { ...rows[0], is_active: Boolean(rows[0].is_active) } : null;
  },
  async listPracticeProblems(sheetId = null) {
    if (sheetId) {
      const [rows] = await getPool().execute(
        'SELECT * FROM practice_problems WHERE sheet_id = ? AND is_active = 1 ORDER BY sort_order ASC, id ASC',
        [Number(sheetId)]
      );
      return rows.map((r) => ({ ...r, tags: safeJsonParse(r.tags_json, []), is_active: Boolean(r.is_active) }));
    }
    const [rows] = await getPool().query(
      'SELECT * FROM practice_problems WHERE is_active = 1 ORDER BY sheet_id ASC, sort_order ASC, id ASC'
    );
    return rows.map((r) => ({ ...r, tags: safeJsonParse(r.tags_json, []), is_active: Boolean(r.is_active) }));
  },
  async getPracticeProblemById(id) {
    const [rows] = await getPool().execute(
      'SELECT * FROM practice_problems WHERE id = ? LIMIT 1',
      [Number(id)]
    );
    return rows[0] ? { ...rows[0], tags: safeJsonParse(rows[0].tags_json, []) } : null;
  },
  async createPracticeProblem(data) {
    const [res] = await getPool().execute(
      `INSERT INTO practice_problems (sheet_id, topic, day_number, title, difficulty, practice_url, platform, article_content, duration_minutes, tags_json, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        Number(data.sheet_id),
        data.topic,
        Number(data.day_number || 1),
        data.title,
        data.difficulty || 'Easy',
        data.practice_url || '',
        data.platform || 'LeetCode',
        data.article_content || '',
        Number(data.duration_minutes || 20),
        JSON.stringify(data.tags || []),
        Number(data.sort_order || 999),
      ]
    );
    return this.getPracticeProblemById(res.insertId);
  },
  async deletePracticeProblem(id) {
    const [res] = await getPool().execute('DELETE FROM practice_problems WHERE id = ?', [Number(id)]);
    return res.affectedRows > 0;
  },
  async listStudentPracticeProgress(studentId = null) {
    let rows;
    if (studentId) {
      [rows] = await getPool().execute(
        'SELECT * FROM student_practice_progress WHERE student_id = ?',
        [Number(studentId)]
      );
    } else {
      [rows] = await getPool().query('SELECT * FROM student_practice_progress');
    }
    return rows.map((r) => ({
      ...r,
      is_solved: Boolean(r.is_solved),
      is_saved: Boolean(r.is_saved),
    }));
  },
  async upsertPracticeProgress({ student_id, problem_id, is_solved, is_saved, time_spent_seconds, notes }) {
    const [existingRows] = await getPool().execute(
      'SELECT * FROM student_practice_progress WHERE student_id = ? AND problem_id = ? LIMIT 1',
      [Number(student_id), Number(problem_id)]
    );
    const cur = existingRows[0];
    const nextSolved = is_solved !== undefined ? Boolean(is_solved) : Boolean(cur?.is_solved);
    const nextSaved = is_saved !== undefined ? Boolean(is_saved) : Boolean(cur?.is_saved);
    const nextTime = time_spent_seconds !== undefined ? Number(time_spent_seconds) : Number(cur?.time_spent_seconds || 0);
    const nextNotes = notes !== undefined ? notes : cur?.notes || '';
    const nextSolvedAt = nextSolved ? (cur?.solved_at || new Date()) : null;

    await getPool().execute(
      `INSERT INTO student_practice_progress (student_id, problem_id, is_solved, is_saved, time_spent_seconds, notes, solved_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_solved = VALUES(is_solved),
         is_saved = VALUES(is_saved),
         time_spent_seconds = VALUES(time_spent_seconds),
         notes = VALUES(notes),
         solved_at = VALUES(solved_at)`,
      [Number(student_id), Number(problem_id), nextSolved ? 1 : 0, nextSaved ? 1 : 0, nextTime, nextNotes, nextSolvedAt]
    );
    const [rows] = await getPool().execute(
      'SELECT * FROM student_practice_progress WHERE student_id = ? AND problem_id = ?',
      [Number(student_id), Number(problem_id)]
    );
    return { ...rows[0], is_solved: Boolean(rows[0].is_solved), is_saved: Boolean(rows[0].is_saved) };
  },
  async getStudentRoadmap(studentId) {
    const [rows] = await getPool().execute(
      'SELECT * FROM student_roadmaps WHERE student_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1',
      [Number(studentId)]
    );
    if (!rows[0]) return null;
    return {
      ...rows[0],
      sheet_slugs: safeJsonParse(rows[0].sheet_slugs_json, ['dsa-sheet']),
      is_active: Boolean(rows[0].is_active),
    };
  },
  async saveStudentRoadmap({ student_id, title, sheet_slugs, duration_days, daily_target, start_date }) {
    await getPool().execute('UPDATE student_roadmaps SET is_active = 0 WHERE student_id = ?', [Number(student_id)]);
    const [res] = await getPool().execute(
      `INSERT INTO student_roadmaps (student_id, title, sheet_slugs_json, duration_days, daily_target, start_date, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [Number(student_id), title, JSON.stringify(sheet_slugs), Number(duration_days), Number(daily_target), start_date]
    );
    const [rows] = await getPool().execute('SELECT * FROM student_roadmaps WHERE id = ?', [res.insertId]);
    return {
      ...rows[0],
      sheet_slugs: safeJsonParse(rows[0].sheet_slugs_json, ['dsa-sheet']),
      is_active: Boolean(rows[0].is_active),
    };
  },
};
