import React, { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import Navbar from '../components/layout/Navbar.jsx';
import HeroSection from '../components/sections/HeroSection.jsx';
import AboutSection from '../components/sections/AboutSection.jsx';
import TrainingSection from '../components/sections/TrainingSection.jsx';
import InternshipSection from '../components/sections/InternshipSection.jsx';
import WhyChooseUsSection from '../components/sections/WhyChooseUsSection.jsx';
import HowItWorksSection from '../components/sections/HowItWorksSection.jsx';
import ContactSection from '../components/sections/ContactSection.jsx';
import Footer from '../components/layout/Footer.jsx';
import FloatingActions from '../components/layout/FloatingActions.jsx';
import CourseDetailsModal from '../components/modals/CourseDetailsModal.jsx';
import CourseEnquiryModal from '../components/modals/CourseEnquiryModal.jsx';
import InternshipApplyModal from '../components/modals/InternshipApplyModal.jsx';

export default function HomePage() {
  const [site, setSite] = useState({});
  const [courses, setCourses] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  const [detailCourse, setDetailCourse] = useState(null);
  const [enquiryModal, setEnquiryModal] = useState({ open: false, course: null, mode: 'course' });
  const [internshipModal, setInternshipModal] = useState({ open: false, internship: null });

  useEffect(() => {
    Promise.all([api.get('/site'), api.get('/courses'), api.get('/internships')])
      .then(([siteRes, courseRes, internRes]) => {
        setSite(siteRes || {});
        setCourses(courseRes.courses || []);
        setInternships(internRes.internships || []);
      })
      .catch((err) => {
        console.error('Failed to load homepage data:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const openCourseEnquiry = (course = null, mode = 'course') =>
    setEnquiryModal({ open: true, course, mode });

  return (
    <div className="min-h-screen bg-white text-[#111827]">
      {/* 1. Navbar */}
      <Navbar
        company={site.company}
        courses={courses}
        onSelectCourse={(course) => openCourseEnquiry(course, 'course')}
      />

      <main>
        {/* 2. Hero Section */}
        <HeroSection
          company={site.company}
          stats={site.stats}
          onOpenEnquiry={() => openCourseEnquiry(null, 'course')}
        />

        {/* 3. About Ayush Technologies */}
        <AboutSection
          company={site.company}
          trainers={site.trainers || []}
          infrastructure={site.infrastructure || []}
        />

        {/* 4. Training Programs */}
        {loading && courses.length === 0 ? (
          <section id="training" className="py-20 bg-[#F8FAFC] text-center text-sm text-ink-muted">
            Loading training programs...
          </section>
        ) : (
          <TrainingSection
            courses={courses}
            onViewDetails={(course) => setDetailCourse(course)}
            onSelectCourse={(course) => openCourseEnquiry(course, 'course')}
          />
        )}

        {/* 5. Internship Programs */}
        <InternshipSection
          internships={internships}
          onApply={(internship) => setInternshipModal({ open: true, internship })}
        />

        {/* 6. Why Choose Us */}
        <WhyChooseUsSection />

        {/* 7. How It Works */}
        <HowItWorksSection />

        {/* 8. Contact / Enquiry */}
        <ContactSection company={site.company} courses={courses} />
      </main>

      {/* 9. Footer */}
      <Footer company={site.company} courses={courses} />

      {/* Persistent floating actions */}
      <FloatingActions
        company={site.company}
        onOpenCallback={() => openCourseEnquiry(null, 'callback')}
      />

      {/* Interactive Modals */}
      <CourseDetailsModal
        course={detailCourse}
        onClose={() => setDetailCourse(null)}
        onSelectCourse={(course) => openCourseEnquiry(course, 'course')}
      />
      <CourseEnquiryModal
        open={enquiryModal.open}
        course={enquiryModal.course}
        mode={enquiryModal.mode}
        courses={courses}
        company={site.company}
        onClose={() => setEnquiryModal({ open: false, course: null, mode: 'course' })}
      />
      <InternshipApplyModal
        open={internshipModal.open}
        internship={internshipModal.internship}
        internships={internships}
        onClose={() => setInternshipModal({ open: false, internship: null })}
      />
    </div>
  );
}
