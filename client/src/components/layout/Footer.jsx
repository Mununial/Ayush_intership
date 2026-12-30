import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ExternalLink, Instagram, Linkedin } from 'lucide-react';
import BrandLogo from '../common/BrandLogo.jsx';

export default function Footer({ company, courses = [] }) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#F0F9FF] text-[#0C4A6E] border-t-2 border-skybrand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-ink-muted leading-relaxed">
              {company?.tagline || 'Innovate. Integrate. Elevate.'} Practical IT training, structured internship mentorship, and a personalized digital learning portal in Bhubaneswar.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={company?.instagramUrl || 'https://www.instagram.com/ayush_technologies/'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="w-9 h-9 rounded-full border border-skybrand-300 bg-white flex items-center justify-center text-skybrand-600 hover:bg-skybrand-500 hover:text-white hover:border-skybrand-500 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              {company?.linkedinUrl && (
                <a
                  href={company.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="w-9 h-9 rounded-full border border-skybrand-300 bg-white flex items-center justify-center text-skybrand-600 hover:bg-skybrand-500 hover:text-white hover:border-skybrand-500 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation — strictly approved sections only */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#0C4A6E] mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              {[
                ['Home', '#home'],
                ['Training Programs', '#training'],
                ['Internship Programs', '#internships'],
                ['Why Choose Us', '#why-us'],
                ['How It Works', '#how-it-works'],
                ['Contact / Enquiry', '#contact'],
              ].map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="hover:text-skybrand-600 transition-colors">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#0C4A6E] mb-4">Training Tracks</h3>
            <ul className="space-y-2 text-sm text-ink-muted">
              {courses.map((c) => (
                <li key={c.id}>
                  <a href="#training" className="hover:text-skybrand-600 transition-colors leading-snug block">
                    {c.category}
                  </a>
                </li>
              ))}
              <li className="pt-2 border-t border-skybrand-200">
                <Link to="/login" className="text-skybrand-600 hover:text-[#0C4A6E] font-semibold">
                  Student &amp; Admin Login →
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#0C4A6E] mb-4">Campus Contact</h3>
            <ul className="space-y-3 text-sm text-ink-muted">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-skybrand-500 shrink-0 mt-0.5" />
                <span>
                  {company?.address || 'BDA Market Complex, Block-A, Baramunda, Bhubaneswar, Odisha 751003'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-skybrand-500 shrink-0" />
                <a
                  href={`tel:${(company?.phone || '+919938914282').replace(/\s+/g, '')}`}
                  className="hover:text-skybrand-600"
                >
                  {company?.phone || '+91 99389 14282'}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-skybrand-500 shrink-0" />
                <a href={`mailto:${company?.email || 'hr@ayushtechnologies.in'}`} className="hover:text-skybrand-600">
                  {company?.email || 'hr@ayushtechnologies.in'}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-skybrand-500 shrink-0" />
                <span>{company?.hours || 'Mon – Sat, 10:00 AM – 7:00 PM'}</span>
              </li>
              {company?.mapsUrl && (
                <li>
                  <a
                    href={company.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-skybrand-600 hover:text-[#0C4A6E] mt-1"
                  >
                    Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-skybrand-200 bg-skybrand-100/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-20 lg:pb-16 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <p>© {year} Ayush Technologies, Baramunda, Bhubaneswar, Odisha. All rights reserved.</p>
          <p className="text-ink-subtle">Enquiry &amp; Registration Platform • ayushtechnologies.in</p>
        </div>
      </div>
    </footer>
  );
}
