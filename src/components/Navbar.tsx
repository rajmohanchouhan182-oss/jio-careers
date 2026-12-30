import { useEffect, useState } from 'react';
import { LogOut, Menu, User, X } from 'lucide-react';
import type { DemoUser } from '../data/careersData';

interface NavbarProps {
  activeSection: string;
  user: DemoUser | null;
  brandText: string;
  logoUrl: string;
  onOpenAuth: () => void;
  onLogout: () => void;
  onNavigate: (sectionId: string) => void;
}

const NAV_LINKS: { id: string; label: string }[] = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT JIO' },
  { id: 'departments', label: 'DEPARTMENTS' },
  { id: 'jobs', label: 'OPEN JOBS' },
  { id: 'contact', label: 'CONTACT' },
];

export default function Navbar({
  activeSection,
  user,
  brandText,
  logoUrl,
  onOpenAuth,
  onLogout,
  onNavigate,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    setLogoError(false);
  }, [logoUrl]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs'
          : 'bg-white border-b border-slate-200/70'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Brand Logo */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="flex shrink-0 items-center whitespace-nowrap group"
          aria-label={`${brandText} Home`}
        >
          {logoUrl && !logoError ? (
            <img
              src={logoUrl}
              alt={brandText}
              onError={() => setLogoError(true)}
              className="h-8 w-auto object-contain md:h-9 lg:h-10 transition-transform duration-200 group-hover:scale-[1.02]"
            />
          ) : (
            <span className="text-[17px] font-extrabold tracking-tight text-[#0A2885] whitespace-nowrap">
              {brandText}
            </span>
          )}
        </a>

        {/* Zone 2: Center Navigation (Single horizontal line >= 768px) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex md:items-center md:gap-4 lg:gap-7"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className={`relative py-2 md:text-[11px] lg:text-[12.5px] font-semibold tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#0F3CC9]'
                    : 'text-slate-600 hover:text-[#0F3CC9]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#E42529] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Auth Action (Desktop/Tablet) & Hamburger (Mobile) */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden md:flex md:items-center md:gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex max-w-[140px] items-center gap-1.5 rounded-lg bg-[#EBF0FC] px-3 py-1.5 text-xs font-semibold text-[#0A2885] whitespace-nowrap">
                  <User className="h-3.5 w-3.5 shrink-0 text-[#0F3CC9]" aria-hidden="true" />
                  <span className="truncate">{user.name}</span>
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-[#E42529]/40 hover:bg-red-50 hover:text-[#E42529] cursor-pointer"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0F3CC9] md:px-3 md:py-2 lg:px-4 lg:py-2 md:text-xs lg:text-[13px] font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#0A2885] cursor-pointer"
              >
                Login / Register
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#0A2885] transition-colors hover:bg-[#F4F6FA] md:hidden cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Drawer (< 768px) */}
      <div
        id="mobile-nav-drawer"
        className={`overflow-hidden border-t border-slate-200 bg-white transition-all duration-200 md:hidden ${
          mobileMenuOpen ? 'max-h-[420px] opacity-100' : 'max-h-0 opacity-0 border-t-0 pointer-events-none'
        }`}
      >
        <nav aria-label="Mobile navigation" className="space-y-1 px-4 py-4">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold tracking-[0.03em] transition-colors ${
                  isActive
                    ? 'bg-[#EBF0FC] text-[#0F3CC9]'
                    : 'text-slate-700 hover:bg-[#F4F6FA] hover:text-[#0F3CC9]'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#E42529]"
                  />
                )}
              </a>
            );
          })}

          <div className="mt-3 border-t border-slate-100 pt-3">
            {user ? (
              <div className="flex items-center justify-between gap-3 rounded-lg bg-[#F4F6FA] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <User className="h-4 w-4 shrink-0 text-[#0F3CC9]" aria-hidden="true" />
                  <span className="truncate text-sm font-semibold text-[#0A2885]">
                    {user.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold text-[#E42529] hover:bg-red-50 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full rounded-lg bg-[#0F3CC9] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A2885] cursor-pointer"
              >
                Login / Register
              </button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
