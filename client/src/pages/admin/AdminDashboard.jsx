import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Briefcase, MessageSquare, FileText, Users, Layers } from 'lucide-react';
import { api } from '../../lib/api.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/overview').then(setData);
  }, []);

  if (!data) return <div className="py-12 text-center text-sm text-ink-muted">Loading overview...</div>;

  const { stats, recentEnquiries, recentApplications } = data;
  const cards = [
    { label: 'Active Courses', value: `${stats.activeCourses}/${stats.totalCourses}`, icon: BookOpen, to: '/admin/courses' },
    { label: 'Internships', value: stats.totalInternships, icon: Briefcase, to: '/admin/internships' },
    { label: 'New Enquiries', value: stats.newEnquiries, sub: `${stats.totalEnquiries} total`, icon: MessageSquare, to: '/admin/enquiries' },
    { label: 'New Applications', value: stats.newApplications, sub: `${stats.totalApplications} total`, icon: FileText, to: '/admin/applications' },
    { label: 'Student Accounts', value: stats.totalStudents, icon: Users, to: '/admin/students' },
    { label: 'LMS Lessons', value: stats.totalLessons, sub: `${stats.lessonsCompletedAll} completions`, icon: Layers, to: '/admin/content' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#0C4A6E]">Platform Overview</h2>
        <p className="text-sm text-ink-muted mt-1">
          Manage courses, internships, enquiries, applications, student accounts, and learning content.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className="bg-white rounded-2xl border border-skybrand-200/80 p-5 hover:border-skybrand-400 hover:shadow-card-hover transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-ink-muted">{c.label}</span>
                <div className="w-8 h-8 rounded-lg bg-skybrand-100 text-skybrand-600 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#0C4A6E]">{c.value}</p>
              {c.sub && <p className="text-xs text-ink-subtle mt-1">{c.sub}</p>}
            </Link>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-skybrand-200/80 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#0C4A6E]">Recent Enquiries</h3>
            <Link to="/admin/enquiries" className="text-xs font-semibold text-skybrand-600 hover:underline">
              Open Excel Sheet →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentEnquiries.map((e) => (
              <div key={e.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0C4A6E] truncate">{e.full_name}</p>
                  <p className="text-xs text-ink-muted truncate">
                    {e.selected_course_title || e.enquiry_type} • {e.mobile}
                  </p>
                </div>
                <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-skybrand-100 text-skybrand-700 shrink-0">
                  {e.status}
                </span>
              </div>
            ))}
            {recentEnquiries.length === 0 && (
              <p className="py-6 text-xs text-ink-muted text-center">No enquiries submitted yet.</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-skybrand-200/80 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#0C4A6E]">Recent Internship Applications</h3>
            <Link to="/admin/applications" className="text-xs font-semibold text-skybrand-600 hover:underline">
              Open Excel Sheet →
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentApplications.map((a) => (
              <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0C4A6E] truncate">{a.full_name}</p>
                  <p className="text-xs text-ink-muted truncate">
                    {a.preferred_domain} • {a.college}
                  </p>
                </div>
                <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0C4A6E] shrink-0">
                  {a.status}
                </span>
              </div>
            ))}
            {recentApplications.length === 0 && (
              <p className="py-6 text-xs text-ink-muted text-center">No internship applications yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
