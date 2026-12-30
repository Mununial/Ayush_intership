import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'url';
import { env, useMySQL } from '../config/env.js';
import { initialCourses, initialInternships, initialSiteSettings, initialSubjects } from './seedData.js';
import { initialPracticeSheets } from './practiceSeedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function initMySQLSchemaAndSeed() {
  if (!useMySQL) {
    throw new Error('DB_HOST, DB_USER, and DB_NAME must be configured to initialize Hostinger MySQL.');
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
    console.log('[db:init] Ensuring schema.sql tables exist...');
    await conn.query(schemaSql);

    // Site settings (only insert when key does not exist yet so admin edits persist)
    for (const [key, value] of Object.entries(initialSiteSettings)) {
      await conn.execute(
        'INSERT INTO site_settings (setting_key, setting_value_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_key = setting_key',
        [key, JSON.stringify(value)]
      );
    }

    // Courses (only seed when table is empty so admin deletions stay deleted)
    const courseIdBySlug = new Map();
    const [[existingCourses]] = await conn.execute('SELECT COUNT(*) AS cnt FROM courses');
    if (existingCourses.cnt === 0) {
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
      }
    }
    const [courseRows] = await conn.execute('SELECT id, slug FROM courses');
    for (const row of courseRows) courseIdBySlug.set(row.slug, row.id);

    // Internships (only seed when table is empty)
    const [[existingInternships]] = await conn.execute('SELECT COUNT(*) AS cnt FROM internships');
    if (existingInternships.cnt === 0) {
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
    }

    // Subjects, Modules, Lessons, Assignments, Resources (only seed when subjects table is empty)
    const [[existingSubjects]] = await conn.execute('SELECT COUNT(*) AS cnt FROM subjects');
    if (existingSubjects.cnt === 0) {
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

    // Seed Practice Sheets & Problems (idempotent — only when practice_sheets table is empty)
    const [[existingSheets]] = await conn.execute('SELECT COUNT(*) AS cnt FROM practice_sheets');
    if (existingSheets.cnt === 0) {
      for (const sh of initialPracticeSheets) {
        const [shRes] = await conn.execute(
          `INSERT INTO practice_sheets (slug, title, subtitle, description, accent_label, sort_order, is_active)
           VALUES (?, ?, ?, ?, ?, ?, 1)
           ON DUPLICATE KEY UPDATE slug = slug`,
          [sh.slug, sh.title, sh.subtitle, sh.description, sh.accent_label, sh.sort_order]
        );
        const sheetId = shRes.insertId;
        let order = 1;
        for (const p of sh.problems) {
          await conn.execute(
            `INSERT INTO practice_problems (sheet_id, topic, day_number, title, difficulty, practice_url, platform, article_content, duration_minutes, tags_json, sort_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [
              sheetId,
              p.topic,
              p.day_number || 1,
              p.title,
              p.difficulty || 'Easy',
              p.practice_url || '',
              p.platform || 'LeetCode',
              p.article_content || '',
              p.duration_minutes || 20,
              JSON.stringify(p.tags || []),
              order++,
            ]
          );
        }
      }
      console.log(`[db:init] Seeded ${initialPracticeSheets.length} practice sheets.`);
    } else {
      // Idempotent upgrade: sync DSA Sheet to latest 34-day / 190-problem catalog without breaking student progress FKs
      const dsaSeed = initialPracticeSheets.find((s) => s.slug === 'dsa-sheet');
      const [[dsaRow]] = await conn.execute('SELECT id FROM practice_sheets WHERE slug = ? LIMIT 1', ['dsa-sheet']);
      if (dsaSeed && dsaRow) {
        const [existingDsa] = await conn.execute(
          'SELECT id, title, practice_url, is_active FROM practice_problems WHERE sheet_id = ?',
          [dsaRow.id]
        );
        const activeCount = existingDsa.filter((r) => r.is_active).length;
        if (activeCount < dsaSeed.problems.length) {
          const matchedIds = new Set();
          const normTitle = (t) => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');
          const normUrl = (u) => String(u || '').trim().toLowerCase().replace(/\/description\/?$/, '/').replace(/\/+$/, '');

          await conn.execute('UPDATE practice_sheets SET description = ? WHERE id = ?', [
            dsaSeed.description,
            dsaRow.id,
          ]);

          let order = 1;
          for (const p of dsaSeed.problems) {
            const pTitle = normTitle(p.title);
            const pUrl = normUrl(p.practice_url);
            const existing = existingDsa.find(
              (r) =>
                !matchedIds.has(r.id) &&
                (normTitle(r.title) === pTitle || (pUrl && normUrl(r.practice_url) === pUrl))
            );
            if (existing) {
              matchedIds.add(existing.id);
              await conn.execute(
                `UPDATE practice_problems
                 SET topic = ?, day_number = ?, title = ?, difficulty = ?, practice_url = ?, platform = ?, duration_minutes = ?, tags_json = ?, sort_order = ?, is_active = 1
                 WHERE id = ?`,
                [
                  p.topic,
                  p.day_number || 1,
                  p.title,
                  p.difficulty || 'Easy',
                  p.practice_url || '',
                  p.platform || 'LeetCode',
                  p.duration_minutes || 30,
                  JSON.stringify(p.tags || []),
                  order++,
                  existing.id,
                ]
              );
            } else {
              await conn.execute(
                `INSERT INTO practice_problems (sheet_id, topic, day_number, title, difficulty, practice_url, platform, article_content, duration_minutes, tags_json, sort_order, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
                [
                  dsaRow.id,
                  p.topic,
                  p.day_number || 1,
                  p.title,
                  p.difficulty || 'Easy',
                  p.practice_url || '',
                  p.platform || 'LeetCode',
                  p.article_content || '',
                  p.duration_minutes || 30,
                  JSON.stringify(p.tags || []),
                  order++,
                ]
              );
            }
          }
          // Soft-deactivate superseded legacy rows so student progress FK rows remain intact and count stays exact
          for (const old of existingDsa) {
            if (!matchedIds.has(old.id) && old.is_active) {
              await conn.execute('UPDATE practice_problems SET is_active = 0 WHERE id = ?', [old.id]);
            }
          }
          console.log(`[db:init] Synced DSA Sheet to ${dsaSeed.problems.length} problems across 34 days.`);
        }
      }
    }

    // Ensure admin user if SEED_ADMIN_PASSWORD is configured (never overwrites existing password!)
    if (env.seed.adminPassword && !env.seed.adminPassword.startsWith('CHANGE_ME')) {
      const [[existingAdmin]] = await conn.execute(
        'SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
        [env.seed.adminEmail]
      );
      if (!existingAdmin) {
        const hash = await bcrypt.hash(env.seed.adminPassword, 12);
        await conn.execute(
          `INSERT INTO users (full_name, email, password_hash, role, is_active)
           VALUES (?, ?, ?, 'admin', 1)`,
          [env.seed.adminName, env.seed.adminEmail.toLowerCase(), hash]
        );
        console.log(`[db:init] Created initial admin account: ${env.seed.adminEmail}`);
      }
    } else {
      console.warn('[db:init] SEED_ADMIN_PASSWORD not set — skipped initial admin creation.');
    }

    // Optional demo student seed (only if password explicitly set and account does not exist yet)
    if (env.seed.studentPassword && !env.seed.studentPassword.startsWith('CHANGE_ME')) {
      const [[existingStudent]] = await conn.execute(
        'SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1',
        [env.seed.studentEmail]
      );
      if (!existingStudent) {
        const hash = await bcrypt.hash(env.seed.studentPassword, 12);
        const [stuRes] = await conn.execute(
          `INSERT INTO users (full_name, email, password_hash, role, college, branch, semester, is_active)
           VALUES (?, ?, ?, 'student', 'Demo Engineering College', 'Computer Science', '6th Semester', 1)`,
          [env.seed.studentName, env.seed.studentEmail.toLowerCase(), hash]
        );
        const firstCourseId = courseIdBySlug.get('full-stack-web-development');
        if (stuRes.insertId && firstCourseId) {
          await conn.execute(
            'INSERT INTO enrollments (student_id, course_id, status) VALUES (?, ?, "active") ON DUPLICATE KEY UPDATE status = status',
            [stuRes.insertId, firstCourseId]
          );
        }
        console.log(`[db:init] Created demo student account: ${env.seed.studentEmail}`);
      }
    }

    console.log('[db:init] Hostinger MySQL schema & seed ready.');
  } finally {
    await conn.end();
  }
}

// Allow direct execution via `npm run db:init`
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  initMySQLSchemaAndSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[db:init] Failed:', err.message);
      process.exit(1);
    });
}
