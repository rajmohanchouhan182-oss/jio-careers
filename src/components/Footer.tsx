import { useEffect, useState } from 'react';
import { Lock, Mail, MapPin, Phone } from 'lucide-react';
import type { SiteSettings } from '../data/careersData';

interface FooterProps {
  siteSettings: SiteSettings;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export default function Footer({
  siteSettings,
  onNavigate,
  onOpenAdmin,
}: FooterProps) {
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    setLogoError(false);
  }, [siteSettings.logoUrl]);

  const handleLinkClick = (sectionId: string) => {
    onNavigate(sectionId);
  };

  return (
    <footer id="contact" className="bg-[#0A2885] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('home');
              }}
              aria-label={`${siteSettings.brandText} Home`}
              className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-xs transition-opacity hover:opacity-95"
            >
              {siteSettings.logoUrl && !logoError ? (
                <img
                  src={siteSettings.logoUrl}
                  alt={siteSettings.brandText}
                  onError={() => setLogoError(true)}
                  className="h-9 w-auto object-contain sm:h-10"
                />
              ) : (
                <span className="text-base font-extrabold tracking-tight text-[#0A2885]">
                  {siteSettings.brandText}
                </span>
              )}
            </a>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-blue-100">
              A modern recruitment portal demo connecting students, freshers,
              and professionals with sample opportunities across India.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-bold tracking-wide text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-blue-100">
              {[
                { id: 'home', label: 'Home' },
                { id: 'about', label: 'About Jio' },
                { id: 'departments', label: 'Departments' },
                { id: 'jobs', label: 'Open Jobs' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(link.id);
                    }}
                    className="transition-colors hover:text-white hover:underline underline-offset-4"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Placeholder Contact Info */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-bold tracking-wide text-white">
              Contact Information
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-blue-100">
              <li className="flex items-start gap-2.5">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-200"
                  aria-hidden="true"
                />
                <span>{siteSettings.contactEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-200"
                  aria-hidden="true"
                />
                <span className="tabular-nums">{siteSettings.contactPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-200"
                  aria-hidden="true"
                />
                <span>Navi Mumbai, Maharashtra 400701, India (Sample Address)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal, Educational Disclaimer & Subtle Admin Entry */}
        <div className="mt-12 border-t border-white/15 pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-blue-100">
            {siteSettings.disclaimerText}
          </p>
          <div className="flex shrink-0 items-center gap-4 whitespace-nowrap">
            <span className="text-xs text-blue-200">
              {siteSettings.reelBannerText}
            </span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/25 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
