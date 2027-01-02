import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './components/common/Toast.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

import HomePage from './pages/HomePage.jsx';
import CourseCatalogPage from './pages/CourseCatalogPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

import LmsLayout from './components/lms/LmsLayout.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import PracticeSheetPage from './pages/student/PracticeSheetPage.jsx';
import RoadmapPage from './pages/student/RoadmapPage.jsx';
import SavedQuestionsPage from './pages/student/SavedQuestionsPage.jsx';
import DownloadableNotesPage from './pages/student/DownloadableNotesPage.jsx';
import CodeStudioPage from './pages/student/CodeStudioPage.jsx';
import SubjectsCatalog from './pages/student/SubjectsCatalog.jsx';
import SubjectWorkspace from './pages/student/SubjectWorkspace.jsx';
import TargetsAndHistory from './pages/student/TargetsAndHistory.jsx';
import StudentAssignments from './pages/student/StudentAssignments.jsx';
import StudentProfile from './pages/student/StudentProfile.jsx';

import AdminLayout from './components/admin/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminCourses from './pages/admin/AdminCourses.jsx';
import AdminInternships from './pages/admin/AdminInternships.jsx';
import AdminEnquiries from './pages/admin/AdminEnquiries.jsx';
import AdminApplications from './pages/admin/AdminApplications.jsx';
import AdminStudents from './pages/admin/AdminStudents.jsx';
import AdminContent from './pages/admin/AdminContent.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Single scrolling public website */}
            <Route path="/" element={<HomePage />} />

            {/* Full Ayush Courses Dropdown Catalog (OS-CIT, OS-CIT A, OS-CIT A+, OCOC, Fees, Selection) */}
            <Route path="/courses" element={<Navigate to="/courses/oscit" replace />} />
            <Route path="/courses/:slug" element={<CourseCatalogPage />} />

            {/* Separate authentication pages */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected Student LMS & Practice Sheets Portal */}
            <Route
              path="/student"
              element={
                <ProtectedRoute role="student">
                  <LmsLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/student/sheets/dsa-sheet" replace />} />
              <Route path="sheets/:slug" element={<PracticeSheetPage />} />
              <Route path="roadmap" element={<RoadmapPage />} />
              <Route path="saved" element={<SavedQuestionsPage />} />
              <Route path="notes" element={<DownloadableNotesPage />} />
              <Route path="compiler" element={<CodeStudioPage />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="subjects" element={<SubjectsCatalog />} />
              <Route path="subjects/:slug" element={<SubjectWorkspace />} />
              <Route path="targets" element={<TargetsAndHistory />} />
              <Route path="assignments" element={<StudentAssignments />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>

            {/* Protected Admin Panel */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="internships" element={<AdminInternships />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
              <Route path="applications" element={<AdminApplications />} />
              <Route path="students" element={<AdminStudents />} />
              <Route path="content" element={<AdminContent />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
