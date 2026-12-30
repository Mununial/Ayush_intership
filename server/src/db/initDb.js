import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'url';
import { env, useMySQL } from '../config/env.js';
import { initialCourses, initialInternships, initialSiteSettings, initialSubjects } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  if (!useMySQL) {
    console.error('[db:init] DB_HOST, DB_USER, and DB_NAME must be configured in server/.env to initialize Hostinger MySQL.');
    process.exit(1);
  }

  const schemaSql = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
  const conn = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    multipleStatements: true,
    ssl: env.db.ssl ? { rejectUnauthorized: false } : undefined,
  });

  try {
    console.log('[db:init] Applying schema.sql...');
    await conn.query(schemaSql);

    // Site settings
    for (const [key, value] of Object.entries(initialSiteSettings)) {
      await conn.execute(
        'INSERT INTO site_settings (setting_key, setting_value_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_key = setting_key',
        [key, JSON.stringify(value)]
      );
    }

    // Courses
    const courseIdBySlug = new Map();
    for (const c of initialCourses) {
      await conn.execute(
        `INSERT INTO courses (slug, title, category, mode, short_description, full_description, duration, level, fee_display, syllabus_json, highlights_json, is_featured, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE slug = slug`,
        [
          c.slug,
          c.title,
          c.category,
          c.mode,
          c.short_description,
          c.full_description,
          c.duration,
          c.level,
          c.fee_display,
          JSON.stringify(c.syllabus),
          JSON.stringify(c.highlights),
          c.is_featured ? 1 : 0,
          c.is_active ? 1 : 0,
          c.sort_order,
        ]
      );
      const [rows] = await conn.execute('SELECT id FROM courses WHERE slug = ?', [c.slug]);
      if (rows[0]) courseIdBySlug.set(c.slug, rows[0].id);
    }

    // Internships
    for (const item of initialInternships) {
      await conn.execute(
        `INSERT INTO internships (slug, title, domain, description, duration, eligibility, skills_json, mode, note, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE slug = slug`,
        [
          item.slug,
          item.title,
          item.domain,
          item.description,
          item.duration,
          item.eligibility,
          JSON.stringify(item.skills),
          item.mode,
          item.note,
          item.is_active ? 1 : 0,
          item.sort_order,
        ]
      );
    }

    // Subjects, Modules, Lessons, Assignments, Resources
    for (const s of initialSubjects) {
      const courseId = s.courseSlug ? courseIdBySlug.get(s.courseSlug) || null : null;
      await conn.execute(
        `INSERT INTO subjects (slug, title, course_id, description, icon_name, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE slug = slug`,
        [s.slug, s.title, courseId, s.description, s.icon_name, s.sort_order]
      );
      const [[subjectRow]] = await conn.execute('SELECT id FROM subjects WHERE slug = ?', [s.slug]);
      const subjectId = subjectRow.id;

      const [[existingMods]] = await conn.execute('SELECT COUNT(*) AS cnt FROM modules WHERE subject_id = ?', [subjectId]);
      if (existingMods.cnt === 0) {
        let modOrder = 1;
        for (const m of s.modules) {
          const [modRes] = await conn.execute(
            'INSERT INTO modules (subject_id, title, description, sort_order, is_active) VALUES (?, ?, ?, ?, 1)',
            [subjectId, m.title, m.description || '', modOrder++]
          );
          const moduleId = modRes.insertId;
          let lessonOrder = 1;
          for (const l of m.lessons) {
            await conn.execute(
              `INSERT INTO lessons (module_id, subject_id, title, lesson_type, duration_minutes, difficulty, content_markdown, code_example, practice_prompt, sort_order, is_active)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
              [
                moduleId,
                subjectId,
                l.title,
                l.lesson_type,
                l.duration_minutes,
                l.difficulty,
                l.content_markdown,
                l.code_example || '',
                l.practice_prompt || '',
                lessonOrder++,
              ]
            );
          }
        }
        for (const a of s.assignments || []) {
          await conn.execute(
            'INSERT INTO assignments (subject_id, title, description, due_date, max_score, is_active) VALUES (?, ?, ?, ?, ?, 1)',
            [subjectId, a.title, a.description, a.due_date || null, a.max_score || 100]
          );
        }
        for (const r of s.resources || []) {
          await conn.execute(
            'INSERT INTO resources (subject_id, title, description, resource_type, external_url) VALUES (?, ?, ?, ?, ?)',
            [subjectId, r.title, r.description || '', r.resource_type || 'notes', r.external_url || '']
          );
        }
      }
    }

    // Seed admin only if password explicitly configured in .env (never hardcoded!)
    if (env.seed.adminPassword && !env.seed.adminPassword.startsWith('CHANGE_ME')) {
      const hash = await bcrypt.hash(env.seed.adminPassword, 12);
      await conn.execute(
        `INSERT INTO users (full_name, email, password_hash, role, is_active)
         VALUES (?, ?, ?, 'admin', 1)
         ON DUPLICATE KEY UPDATE role = 'admin'`,
        [env.seed.adminName, env.seed.adminEmail.toLowerCase(), hash]
      );
      console.log(`[db:init] Ensured admin account: ${env.seed.adminEmail}`);
    } else {
      console.warn('[db:init] SEED_ADMIN_PASSWORD not configured in server/.env — skipped admin seed.');
    }

    // Optional demo student seed
    if (env.seed.studentPassword && !env.seed.studentPassword.startsWith('CHANGE_ME')) {
      const hash = await bcrypt.hash(env.seed.studentPassword, 12);
      await conn.execute(
        `INSERT INTO users (full_name, email, password_hash, role, college, branch, semester, is_active)
         VALUES (?, ?, ?, 'student', 'Demo Engineering College', 'Computer Science', '6th Semester', 1)
         ON DUPLICATE KEY UPDATE email = email`,
        [env.seed.studentName, env.seed.studentEmail.toLowerCase(), hash]
      );
      const [[studentRow]] = await conn.execute('SELECT id FROM users WHERE email = ?', [env.seed.studentEmail.toLowerCase()]);
      const firstCourseId = courseIdBySlug.get('full-stack-web-development');
      if (studentRow && firstCourseId) {
        await conn.execute(
          'INSERT INTO enrollments (student_id, course_id, status) VALUES (?, ?, "active") ON DUPLICATE KEY UPDATE status = status',
          [studentRow.id, firstCourseId]
        );
      }
      console.log(`[db:init] Ensured demo student account: ${env.seed.studentEmail}`);
    }

    console.log('[db:init] Hostinger MySQL schema & seed completed successfully.');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('[db:init] Failed:', err.message);
  process.exit(1);
});
