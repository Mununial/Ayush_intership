import express from 'express';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';
import { env } from '../config/env.js';
import { store } from '../db/store.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/errorHandler.js';
import { asyncHandler } from '../utils/helpers.js';

const router = express.Router();
router.use(requireAuth, requireRole('student', 'admin'));

function buildWeeklySeries(progressRows) {
  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const count = progressRows.filter(
      (p) => p.status === 'completed' && p.completed_at && String(p.completed_at).slice(0, 10) === key
    ).length;
    const minutes = progressRows
      .filter((p) => p.completed_at && String(p.completed_at).slice(0, 10) === key)
      .reduce((sum, p) => sum + Number(p.time_spent_minutes || 0), 0);
    days.push({ date: key, day: label, lessons: count, minutes });
  }
  return days;
}

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const studentId = req.user.id;
    const [enrollments, subjects, modules, lessons, progressRows, targets, assignments, studentAssignments, history] =
      await Promise.all([
        store.listEnrollments(studentId),
        store.listSubjects({ includeInactive: false }),
        store.listModules(),
        store.listLessons(),
        store.listStudentProgress(studentId),
        store.listTargets(studentId),
        store.listAssignments(),
        store.listStudentAssignments(studentId),
        store.listHistory(studentId, 20),
      ]);

    const progressMap = new Map(progressRows.map((p) => [p.lesson_id, p]));
    const saMap = new Map(studentAssignments.map((a) => [a.assignment_id, a]));

    const subjectProgress = subjects.map((sub) => {
      const subLessons = lessons.filter((l) => l.subject_id === sub.id);
      const subModules = modules.filter((m) => m.subject_id === sub.id);
      const completed = subLessons.filter((l) => progressMap.get(l.id)?.status === 'completed').length;
      const percent = subLessons.length ? Math.round((completed / subLessons.length) * 100) : 0;
      return {
        ...sub,
        moduleCount: subModules.length,
        totalLessons: subLessons.length,
        completedLessons: completed,
        pendingLessons: Math.max(0, subLessons.length - completed),
        progressPercent: percent,
      };
    });

    const totalLessons = lessons.length;
    const completedLessons = lessons.filter((l) => progressMap.get(l.id)?.status === 'completed').length;
    const totalMinutes = progressRows.reduce((s, p) => s + Number(p.time_spent_minutes || 0), 0);
    const completedTargets = targets.filter((t) => t.is_completed).length;

    const pendingAssignments = assignments.filter((a) => {
      const status = saMap.get(a.id)?.status || 'pending';
      return status === 'pending';
    }).length;

    const practiceLessons = lessons.filter((l) => l.lesson_type === 'practice' || l.lesson_type === 'code');
    const practiceSolved = practiceLessons.filter((l) => progressMap.get(l.id)?.status === 'completed').length;

    res.json({
      student: req.user,
      summary: {
        overallPercent: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0,
        completedLessons,
        pendingLessons: Math.max(0, totalLessons - completedLessons),
        totalLessons,
        enrolledCount: enrollments.length,
        totalMinutes,
        completedTargets,
        totalTargets: targets.length,
        pendingAssignments,
        submittedAssignments: assignments.length - pendingAssignments,
        practiceSolved,
        practiceTotal: practiceLessons.length,
      },
      enrollments,
      subjects: subjectProgress,
      dailyTargets: targets.filter((t) => t.target_type === 'daily'),
      weeklyTargets: targets.filter((t) => t.target_type === 'weekly'),
      weeklyActivity: buildWeeklySeries(progressRows),
      history,
    });
  })
);

router.get(
  '/subjects',
  asyncHandler(async (req, res) => {
    const [subjects, modules, lessons, progressRows] = await Promise.all([
      store.listSubjects({ includeInactive: false }),
      store.listModules(),
      store.listLessons(),
      store.listStudentProgress(req.user.id),
    ]);
    const progressMap = new Map(progressRows.map((p) => [p.lesson_id, p]));
    const data = subjects.map((s) => {
      const sLessons = lessons.filter((l) => l.subject_id === s.id);
      const completed = sLessons.filter((l) => progressMap.get(l.id)?.status === 'completed').length;
      return {
        ...s,
        moduleCount: modules.filter((m) => m.subject_id === s.id).length,
        totalLessons: sLessons.length,
        completedLessons: completed,
        progressPercent: sLessons.length ? Math.round((completed / sLessons.length) * 100) : 0,
      };
    });
    res.json({ subjects: data });
  })
);

router.get(
  '/subjects/:slug',
  asyncHandler(async (req, res) => {
    const subject = await store.getSubjectBySlug(req.params.slug);
    if (!subject || !subject.is_active) {
      return res.status(404).json({ error: 'Subject workspace not found.' });
    }
    const [modules, lessons, progressRows, assignments, studentAssignments, resources] = await Promise.all([
      store.listModules(subject.id),
      store.listLessons(subject.id),
      store.listStudentProgress(req.user.id),
      store.listAssignments(subject.id),
      store.listStudentAssignments(req.user.id),
      store.listResources(subject.id),
    ]);

    const progressMap = new Map(progressRows.map((p) => [p.lesson_id, p]));
    const saMap = new Map(studentAssignments.map((a) => [a.assignment_id, a]));

    const enrichedModules = modules.map((m) => {
      const modLessons = lessons
        .filter((l) => l.module_id === m.id)
        .map((l) => ({
          ...l,
          progress: progressMap.get(l.id) || { status: 'pending', time_spent_minutes: 0, notes: '' },
        }));
      const done = modLessons.filter((l) => l.progress.status === 'completed').length;
      return {
        ...m,
        lessons: modLessons,
        completedCount: done,
        totalCount: modLessons.length,
      };
    });

    const totalLessons = lessons.length;
    const completedLessons = lessons.filter((l) => progressMap.get(l.id)?.status === 'completed').length;

    res.json({
      subject: {
        ...subject,
        totalLessons,
        completedLessons,
        progressPercent: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0,
      },
      modules: enrichedModules,
      assignments: assignments.map((a) => ({
        ...a,
        submission: saMap.get(a.id) || { status: 'pending', submission_text: '', submission_url: '', score: null, feedback: '' },
      })),
      resources,
    });
  })
);

const progressSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed']),
  time_spent_minutes: z.number().int().min(0).max(600).optional(),
  notes: z.string().max(4000).optional(),
});

router.post(
  '/lessons/:id/progress',
  validate(progressSchema),
  asyncHandler(async (req, res) => {
    const lesson = await store.getLessonById(req.params.id);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found.' });
    const subject = await store.getSubjectById(lesson.subject_id);

    const record = await store.upsertLessonProgress({
      student_id: req.user.id,
      lesson_id: lesson.id,
      subject_id: lesson.subject_id,
      status: req.validated.status,
      time_spent_minutes: req.validated.time_spent_minutes ?? (req.validated.status === 'completed' ? lesson.duration_minutes : 0),
      notes: req.validated.notes || '',
    });

    if (req.validated.status === 'completed') {
      await store.addHistory({
        student_id: req.user.id,
        subject_id: lesson.subject_id,
        lesson_id: lesson.id,
        action_type: 'lesson_completed',
        description: `Completed "${lesson.title}"${subject ? ` in ${subject.title}` : ''}`,
      });
    }

    res.json({ progress: record, message: req.validated.status === 'completed' ? 'Marked as completed.' : 'Progress updated.' });
  })
);

// Targets
router.get(
  '/targets',
  asyncHandler(async (req, res) => {
    const targets = await store.listTargets(req.user.id);
    res.json({ targets });
  })
);

const targetSchema = z.object({
  target_type: z.enum(['daily', 'weekly']),
  title: z.string().trim().min(2, 'Target title is required.').max(200),
  goal_count: z.number().int().min(1).max(100).default(1),
  current_count: z.number().int().min(0).max(100).optional().default(0),
  target_date: z.string().min(8).max(20).optional(),
});

router.post(
  '/targets',
  validate(targetSchema),
  asyncHandler(async (req, res) => {
    const target = await store.createTarget({
      student_id: req.user.id,
      ...req.validated,
      target_date: req.validated.target_date || new Date().toISOString().slice(0, 10),
      is_completed: false,
    });
    res.status(201).json({ target });
  })
);

const targetPatchSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  goal_count: z.number().int().min(1).max(100).optional(),
  current_count: z.number().int().min(0).max(100).optional(),
  is_completed: z.boolean().optional(),
});

router.patch(
  '/targets/:id',
  validate(targetPatchSchema),
  asyncHandler(async (req, res) => {
    const updated = await store.updateTarget(Number(req.params.id), req.user.id, req.validated);
    if (!updated) return res.status(404).json({ error: 'Target not found.' });
    if (req.validated.is_completed) {
      await store.addHistory({
        student_id: req.user.id,
        action_type: 'target_completed',
        description: `Achieved ${updated.target_type} target: "${updated.title}"`,
      });
    }
    res.json({ target: updated });
  })
);

router.delete(
  '/targets/:id',
  asyncHandler(async (req, res) => {
    const ok = await store.deleteTarget(Number(req.params.id), req.user.id);
    if (!ok) return res.status(404).json({ error: 'Target not found.' });
    res.json({ message: 'Target removed.' });
  })
);

// Assignments
router.get(
  '/assignments',
  asyncHandler(async (req, res) => {
    const [assignments, studentAssignments, subjects] = await Promise.all([
      store.listAssignments(),
      store.listStudentAssignments(req.user.id),
      store.listSubjects({ includeInactive: true }),
    ]);
    const saMap = new Map(studentAssignments.map((a) => [a.assignment_id, a]));
    const subMap = new Map(subjects.map((s) => [s.id, s]));
    res.json({
      assignments: assignments.map((a) => ({
        ...a,
        subject_title: subMap.get(a.subject_id)?.title || 'Subject',
        subject_slug: subMap.get(a.subject_id)?.slug || '',
        submission: saMap.get(a.id) || { status: 'pending', submission_text: '', submission_url: '', score: null, feedback: '' },
      })),
    });
  })
);

const submitAssignmentSchema = z.object({
  submission_text: z.string().trim().min(3, 'Please include notes or your solution summary.').max(5000),
  submission_url: z.string().trim().max(500).optional().default(''),
});

router.post(
  '/assignments/:id/submit',
  validate(submitAssignmentSchema),
  asyncHandler(async (req, res) => {
    const rec = await store.upsertStudentAssignment({
      student_id: req.user.id,
      assignment_id: Number(req.params.id),
      status: 'submitted',
      submission_text: req.validated.submission_text,
      submission_url: req.validated.submission_url,
    });
    await store.addHistory({
      student_id: req.user.id,
      action_type: 'assignment_submitted',
      description: `Submitted assignment #${req.params.id}`,
    });
    res.json({ submission: rec, message: 'Assignment submitted successfully.' });
  })
);

router.get(
  '/history',
  asyncHandler(async (req, res) => {
    const history = await store.listHistory(req.user.id, 100);
    res.json({ history });
  })
);

// Protected resource file download
router.get(
  '/resources/:id/download',
  asyncHandler(async (req, res) => {
    const resource = await store.getResourceById(req.params.id);
    if (!resource || !resource.file_stored_name) {
      return res.status(404).json({ error: 'Resource file not found.' });
    }
    const safeName = path.basename(resource.file_stored_name);
    const fullPath = path.join(env.uploads.resourcesDir, safeName);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'File no longer exists on server.' });
    }
    res.download(fullPath, resource.file_original_name || safeName);
  })
);

// Helper: compute unambiguous solving streak & full consistency metrics
function computeStreakAndDates(practiceProgress, lessonProgress) {
  const dateSet = new Set();
  for (const p of practiceProgress) {
    if (p.is_solved && p.solved_at) dateSet.add(new Date(p.solved_at).toISOString().slice(0, 10));
  }
  for (const l of lessonProgress) {
    if (l.status === 'completed' && l.completed_at) dateSet.add(new Date(l.completed_at).toISOString().slice(0, 10));
  }

  const activeDates = Array.from(dateSet).sort();

  // Current streak (allowing today or yesterday as latest day)
  let currentStreak = 0;
  const cursor = new Date();
  const todayKey = cursor.toISOString().slice(0, 10);
  if (!dateSet.has(todayKey)) cursor.setDate(cursor.getDate() - 1);
  while (dateSet.has(cursor.toISOString().slice(0, 10))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Best consecutive streak
  let bestStreak = 0;
  let run = 0;
  let prevTime = null;
  for (const dk of activeDates) {
    const t = new Date(`${dk}T00:00:00Z`).getTime();
    if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prevTime = t;
  }

  // Monthly active day counts
  const currentMonthKey = todayKey.slice(0, 7);
  const monthCounts = new Map();
  for (const dk of activeDates) {
    const mk = dk.slice(0, 7);
    monthCounts.set(mk, (monthCounts.get(mk) || 0) + 1);
  }
  const thisMonth = monthCounts.get(currentMonthKey) || 0;
  const bestMonth = monthCounts.size ? Math.max(...monthCounts.values()) : 0;

  return {
    streak: currentStreak,
    activeDates,
    streakDetails: {
      currentStreak,
      bestStreak,
      thisMonth,
      bestMonth,
      totalActive: activeDates.length,
    },
  };
}

function summarizeDifficulty(problems, progressMap) {
  const stats = {
    total: problems.length,
    solved: 0,
    Easy: { total: 0, solved: 0 },
    Medium: { total: 0, solved: 0 },
    Hard: { total: 0, solved: 0 },
  };
  for (const p of problems) {
    const diff = stats[p.difficulty] ? p.difficulty : 'Easy';
    stats[diff].total += 1;
    if (progressMap.get(p.id)?.is_solved) {
      stats.solved += 1;
      stats[diff].solved += 1;
    }
  }
  stats.percent = stats.total ? Math.round((stats.solved / stats.total) * 100) : 0;
  return stats;
}

// --- Practice Sheets (DSA, DP, MERN, Python, DBMS/SQL, Java) ---
router.get(
  '/sheets',
  asyncHandler(async (req, res) => {
    const [sheets, problems, progress, lessonProgress] = await Promise.all([
      store.listPracticeSheets(),
      store.listPracticeProblems(),
      store.listStudentPracticeProgress(req.user.id),
      store.listStudentProgress(req.user.id),
    ]);
    const progressMap = new Map(progress.map((p) => [p.problem_id, p]));
    const { streak, activeDates } = computeStreakAndDates(progress, lessonProgress);

    const data = sheets.map((s) => {
      const sProblems = problems.filter((p) => p.sheet_id === s.id);
      return { ...s, stats: summarizeDifficulty(sProblems, progressMap) };
    });

    res.json({
      sheets: data,
      overall: summarizeDifficulty(problems, progressMap),
      savedCount: progress.filter((p) => p.is_saved).length,
      streak,
      activeDates,
    });
  })
);

router.get(
  '/sheets/:slug',
  asyncHandler(async (req, res) => {
    const sheet = await store.getPracticeSheetBySlug(req.params.slug);
    if (!sheet || !sheet.is_active) {
      return res.status(404).json({ error: 'Practice sheet not found.' });
    }
    const [problems, progress, lessonProgress, roadmap] = await Promise.all([
      store.listPracticeProblems(sheet.id),
      store.listStudentPracticeProgress(req.user.id),
      store.listStudentProgress(req.user.id),
      store.getStudentRoadmap(req.user.id),
    ]);
    const progressMap = new Map(progress.map((p) => [p.problem_id, p]));
    const { streak, activeDates, streakDetails } = computeStreakAndDates(progress, lessonProgress);

    const enriched = problems.map((p) => ({
      ...p,
      progress: progressMap.get(p.id) || {
        is_solved: false,
        is_saved: false,
        time_spent_seconds: 0,
        notes: '',
        solved_at: null,
      },
    }));

    // Deterministic Problem of the Day from unsolved items
    const unsolved = enriched.filter((p) => !p.progress.is_solved);
    const pool = unsolved.length ? unsolved : enriched;
    const daySeed = Number(new Date().toISOString().slice(0, 10).replace(/-/g, ''));
    const potd = pool.length ? pool[daySeed % pool.length] : null;

    res.json({
      sheet,
      stats: summarizeDifficulty(problems, progressMap),
      problems: enriched,
      potd,
      streak,
      activeDates,
      streakDetails,
      hasRoadmap: Boolean(roadmap),
    });
  })
);

const problemProgressSchema = z.object({
  is_solved: z.boolean().optional(),
  is_saved: z.boolean().optional(),
  time_spent_seconds: z.number().int().min(0).max(86400).optional(),
  notes: z.string().max(5000).optional(),
});

router.post(
  '/problems/:id/progress',
  validate(problemProgressSchema),
  asyncHandler(async (req, res) => {
    const problem = await store.getPracticeProblemById(req.params.id);
    if (!problem) return res.status(404).json({ error: 'Practice problem not found.' });

    const rec = await store.upsertPracticeProgress({
      student_id: req.user.id,
      problem_id: problem.id,
      ...req.validated,
    });

    if (req.validated.is_solved === true) {
      await store.addHistory({
        student_id: req.user.id,
        action_type: 'problem_solved',
        description: `Solved "${problem.title}" (${problem.difficulty} • ${problem.platform})`,
      });
    }

    res.json({ progress: rec });
  })
);

router.get(
  '/saved',
  asyncHandler(async (req, res) => {
    const [sheets, problems, progress] = await Promise.all([
      store.listPracticeSheets(),
      store.listPracticeProblems(),
      store.listStudentPracticeProgress(req.user.id),
    ]);
    const sheetMap = new Map(sheets.map((s) => [s.id, s]));
    const progressMap = new Map(progress.map((p) => [p.problem_id, p]));
    const saved = problems
      .filter((p) => progressMap.get(p.id)?.is_saved)
      .map((p) => ({
        ...p,
        sheet_title: sheetMap.get(p.sheet_id)?.title || 'Sheet',
        sheet_slug: sheetMap.get(p.sheet_id)?.slug || '',
        progress: progressMap.get(p.id),
      }));
    res.json({ saved });
  })
);

router.get(
  '/notes',
  asyncHandler(async (req, res) => {
    const [subjects, resources] = await Promise.all([
      store.listSubjects({ includeInactive: false }),
      store.listResources(),
    ]);
    const subMap = new Map(subjects.map((s) => [s.id, s]));
    res.json({
      resources: resources.map((r) => ({
        ...r,
        subject_title: subMap.get(r.subject_id)?.title || 'General',
        subject_slug: subMap.get(r.subject_id)?.slug || '',
      })),
    });
  })
);

// Safe Cohort Batch Leaderboard (NO emails, phones, or private data exposed)
router.get(
  '/leaderboard',
  asyncHandler(async (req, res) => {
    const [students, problems, allProgress] = await Promise.all([
      store.listStudents(),
      store.listPracticeProblems(),
      store.listStudentPracticeProgress(null),
    ]);
    const topicByProblem = new Map(problems.map((p) => [p.id, `${p.sheet_id}:${p.topic}`]));
    const topicTotals = new Map();
    for (const p of problems) {
      const k = `${p.sheet_id}:${p.topic}`;
      topicTotals.set(k, (topicTotals.get(k) || 0) + 1);
    }

    const sheetFilter = req.query.sheet_id ? Number(req.query.sheet_id) : null;
    const problemIdsInSheet = sheetFilter
      ? new Set(problems.filter((p) => p.sheet_id === sheetFilter).map((p) => p.id))
      : null;

    const totalPool = problemIdsInSheet ? problemIdsInSheet.size : problems.length;

    const entries = students
      .filter((s) => s.is_active)
      .map((s) => {
        const rows = allProgress.filter(
          (p) => p.student_id === s.id && (!problemIdsInSheet || problemIdsInSheet.has(p.problem_id))
        );
        const solvedRows = rows.filter((p) => p.is_solved);
        const activeDateSet = new Set(
          solvedRows.filter((p) => p.solved_at).map((p) => new Date(p.solved_at).toISOString().slice(0, 10))
        );
        const topicSolvedCount = new Map();
        for (const r of solvedRows) {
          const tk = topicByProblem.get(r.problem_id);
          if (tk) topicSolvedCount.set(tk, (topicSolvedCount.get(tk) || 0) + 1);
        }
        let topicsCompleted = 0;
        for (const [tk, cnt] of topicSolvedCount.entries()) {
          if (cnt >= (topicTotals.get(tk) || 999)) topicsCompleted += 1;
        }
        const totalMinutes = Math.round(
          rows.reduce((sum, r) => sum + Number(r.time_spent_seconds || 0), 0) / 60
        );
        const parts = String(s.full_name || 'Student').trim().split(/\s+/);
        const displayName =
          parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
        const initials = parts
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase();

        return {
          student_id: s.id,
          display_name: s.id === req.user.id ? `${displayName} (You)` : displayName,
          initials: initials || 'S',
          solved: solvedRows.length,
          total: totalPool,
          percent: totalPool ? Math.round((solvedRows.length / totalPool) * 100) : 0,
          topics_completed: topicsCompleted,
          total_minutes: totalMinutes,
          active_days: activeDateSet.size,
          is_me: s.id === req.user.id,
        };
      });

    entries.sort((a, b) => b.solved - a.solved || b.active_days - a.active_days || a.display_name.localeCompare(b.display_name));
    res.json({
      leaderboard: entries.map((e, i) => ({ rank: i + 1, ...e })),
      totalStudents: entries.length,
    });
  })
);

// --- Personalized Day-Wise Target / Roadmap Planner ---
router.get(
  '/roadmap',
  asyncHandler(async (req, res) => {
    const [roadmap, sheets, problems, progress, lessonProgress] = await Promise.all([
      store.getStudentRoadmap(req.user.id),
      store.listPracticeSheets(),
      store.listPracticeProblems(),
      store.listStudentPracticeProgress(req.user.id),
      store.listStudentProgress(req.user.id),
    ]);
    const { streak, activeDates, streakDetails } = computeStreakAndDates(progress, lessonProgress);
    if (!roadmap) {
      return res.json({ roadmap: null, days: [], backlogProblems: [], sheets, streak, activeDates, streakDetails });
    }
    const progressMap = new Map(progress.map((p) => [p.problem_id, p]));
    const sheetMap = new Map(sheets.map((s) => [s.id, s]));
    const selectedSlugs = new Set(roadmap.sheet_slugs || ['dsa-sheet']);
    const selectedProblems = problems
      .filter((p) => selectedSlugs.has(sheetMap.get(p.sheet_id)?.slug))
      .map((p) => ({
        ...p,
        sheet_title: sheetMap.get(p.sheet_id)?.title || '',
        sheet_slug: sheetMap.get(p.sheet_id)?.slug || '',
        progress: progressMap.get(p.id) || { is_solved: false, is_saved: false, notes: '' },
      }));

    const start = new Date(roadmap.start_date);
    const todayKey = new Date().toISOString().slice(0, 10);
    const perDay = Math.max(1, Number(roadmap.daily_target || 3));
    const days = [];
    const backlogProblems = [];
    let cursor = 0;
    let dayNum = 1;
    while (cursor < selectedProblems.length && dayNum <= Number(roadmap.duration_days || 60)) {
      const slice = selectedProblems.slice(cursor, cursor + perDay);
      const dt = new Date(start);
      dt.setDate(start.getDate() + (dayNum - 1));
      const dateKey = dt.toISOString().slice(0, 10);
      const solved = slice.filter((p) => p.progress.is_solved).length;
      const estimatedMinutes = slice.reduce((sum, p) => sum + Number(p.duration_minutes || 25), 0);
      const topics = Array.from(
        new Set(slice.map((p) => (p.topic.includes(':') ? p.topic.split(':')[1].trim() : p.topic)))
      );
      let dayStatus = 'upcoming';
      if (solved === slice.length && slice.length > 0) dayStatus = 'completed';
      else if (dateKey === todayKey) dayStatus = 'today';
      else if (dateKey < todayKey) {
        dayStatus = 'backlog';
        for (const bp of slice) {
          if (!bp.progress.is_solved) backlogProblems.push({ ...bp, due_date: dateKey, day_number_plan: dayNum });
        }
      }

      days.push({
        day: dayNum,
        date: dateKey,
        solved,
        total: slice.length,
        estimated_minutes: estimatedMinutes,
        topics,
        status: dayStatus,
        is_sunday: dt.getDay() === 0,
        problems: slice,
      });
      cursor += perDay;
      dayNum += 1;
    }

    res.json({
      roadmap,
      days,
      backlogProblems,
      sheets,
      streak,
      activeDates,
      streakDetails,
      stats: summarizeDifficulty(selectedProblems, progressMap),
    });
  })
);

const roadmapSchema = z.object({
  title: z.string().trim().min(2).max(160).default('My Study Roadmap'),
  sheet_slugs: z.array(z.string()).min(1, 'Select at least one track.'),
  duration_days: z.number().int().min(3).max(180).default(30),
  daily_target: z.number().int().min(1).max(15).default(3),
  start_date: z.string().min(8).max(20).optional(),
});

router.post(
  '/roadmap',
  validate(roadmapSchema),
  asyncHandler(async (req, res) => {
    const roadmap = await store.saveStudentRoadmap({
      student_id: req.user.id,
      ...req.validated,
      start_date: req.validated.start_date || new Date().toISOString().slice(0, 10),
    });
    res.status(201).json({ roadmap, message: 'Day-wise roadmap generated.' });
  })
);

// --- Multi-Language Sandboxed Code Execution Proxy (Zero local exec / zero server RCE!) ---
const ALLOWED_LANGS = [
  'python3',
  'java',
  'cpp',
  'c',
  'javascript',
  'typescript',
  'mysql',
  'go',
  'rust',
  'php',
  'kotlin',
  'csharp',
  'bash',
];

const codeRunSchema = z.object({
  language: z.enum(ALLOWED_LANGS),
  source_code: z.string().min(1, 'Write some code before running.').max(50000),
  input: z.string().max(10000).optional().default(''),
});

// Light per-student sliding window rate limit (max 25 runs / minute)
const runBuckets = new Map();
function checkRunRate(userId) {
  const now = Date.now();
  const windowMs = 60000;
  const arr = (runBuckets.get(userId) || []).filter((ts) => now - ts < windowMs);
  if (arr.length >= 25) return false;
  arr.push(now);
  runBuckets.set(userId, arr);
  return true;
}

router.post(
  '/code/run',
  validate(codeRunSchema),
  asyncHandler(async (req, res) => {
    if (!checkRunRate(req.user.id)) {
      return res.status(429).json({
        error: 'Rate limit reached (25 runs/min). Please wait a few seconds and try again.',
      });
    }

    const { language, source_code, input } = req.validated;
    const apiBase = process.env.CODE_RUNNER_API || 'https://api.paiza.io/runners';
    const apiKey = process.env.CODE_RUNNER_KEY || 'guest';

    const createResp = await fetch(`${apiBase}/create?api_key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_code, language, input }),
      signal: AbortSignal.timeout(10000),
    });

    if (!createResp.ok) {
      return res.status(502).json({
        error: `Sandbox runner returned HTTP ${createResp.status}. Please try again shortly.`,
      });
    }

    const created = await createResp.json();
    if (!created.id) {
      return res.status(502).json({ error: created.error || 'Could not start execution sandbox.' });
    }

    for (let i = 0; i < 18; i++) {
      await new Promise((resolve) => setTimeout(resolve, 750));
      const detResp = await fetch(
        `${apiBase}/get_details?id=${encodeURIComponent(created.id)}&api_key=${encodeURIComponent(apiKey)}`,
        { signal: AbortSignal.timeout(10000) }
      );
      if (!detResp.ok) continue;
      const det = await detResp.json();
      if (det.status === 'completed') {
        return res.json({
          language,
          status: det.status,
          result: det.result || (det.build_stderr ? 'compile_error' : det.stderr ? 'runtime_error' : 'success'),
          stdout: det.stdout || '',
          stderr: det.stderr || '',
          build_stderr: det.build_stderr || '',
          exit_code: det.exit_code ?? 0,
          time: det.time || null,
          memory: det.memory || null,
        });
      }
    }

    return res.status(504).json({
      error: 'Execution timed out (max ~14s). Check for infinite loops and try again.',
    });
  })
);

export default router;
