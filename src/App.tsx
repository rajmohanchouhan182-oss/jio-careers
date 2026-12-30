import { useEffect, useMemo, useState } from 'react';
import AboutSection from './components/AboutSection';
import AdminDashboard from './components/AdminDashboard';
import AdminLoginModal from './components/AdminLoginModal';
import ApplyModal from './components/ApplyModal';
import AuthModal from './components/AuthModal';
import ContactPage from './components/ContactPage';
import DepartmentsSection from './components/DepartmentsSection';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import HomeHighlights from './components/HomeHighlights';
import JobsSection from './components/JobsSection';
import Navbar from './components/Navbar';
import {
  DEFAULT_SITE_SETTINGS,
  JOBS,
  STORAGE_KEYS,
  safeLoadFromStorage,
  safeSaveToStorage,
  type ApplicationStatus,
  type DemoUser,
  type DepartmentId,
  type JobApplication,
  type JobPosting,
  type SiteSettings,
} from './data/careersData';

type ActivePage = 'home' | 'about' | 'departments' | 'jobs' | 'contact' | 'admin';

const VALID_PAGES: ActivePage[] = [
  'home',
  'about',
  'departments',
  'jobs',
  'contact',
  'admin',
];

function isValidPage(page: string): page is ActivePage {
  return VALID_PAGES.includes(page as ActivePage);
}

export default function App() {
  // Multi-page React state router (no external routing library required)
  const [activePage, setActivePage] = useState<ActivePage>('home');

  // Persistent CMS-like demo data synced safely with localStorage
  const [jobs, setJobs] = useState<JobPosting[]>(() => {
    const stored = safeLoadFromStorage<JobPosting[]>(STORAGE_KEYS.jobs, JOBS);
    return Array.isArray(stored) ? stored : JOBS;
  });

  const [applications, setApplications] = useState<JobApplication[]>(() => {
    const stored = safeLoadFromStorage<JobApplication[]>(
      STORAGE_KEYS.applications,
      []
    );
    return Array.isArray(stored) ? stored : [];
  });

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    const stored = safeLoadFromStorage<Partial<SiteSettings>>(
      STORAGE_KEYS.settings,
      DEFAULT_SITE_SETTINGS
    );
    if (!stored || typeof stored !== 'object') return DEFAULT_SITE_SETTINGS;
    return {
      heroHeadline:
        typeof stored.heroHeadline === 'string'
          ? stored.heroHeadline
          : DEFAULT_SITE_SETTINGS.heroHeadline,
      heroSubheadline:
        typeof stored.heroSubheadline === 'string'
          ? stored.heroSubheadline
          : DEFAULT_SITE_SETTINGS.heroSubheadline,
      reelBannerText:
        typeof stored.reelBannerText === 'string'
          ? stored.reelBannerText
          : DEFAULT_SITE_SETTINGS.reelBannerText,
      brandText:
        typeof stored.brandText === 'string'
          ? stored.brandText
          : DEFAULT_SITE_SETTINGS.brandText,
      logoUrl:
        typeof stored.logoUrl === 'string'
          ? stored.logoUrl
          : DEFAULT_SITE_SETTINGS.logoUrl,
      contactEmail:
        typeof stored.contactEmail === 'string'
          ? stored.contactEmail
          : DEFAULT_SITE_SETTINGS.contactEmail,
      contactPhone:
        typeof stored.contactPhone === 'string'
          ? stored.contactPhone
          : DEFAULT_SITE_SETTINGS.contactPhone,
      disclaimerText:
        typeof stored.disclaimerText === 'string'
          ? stored.disclaimerText
          : DEFAULT_SITE_SETTINGS.disclaimerText,
    };
  });

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return safeLoadFromStorage<boolean>(STORAGE_KEYS.adminSession, false) === true;
  });

  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  // Job search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentId | 'All'>('All');

  // Candidate modals state
  const [activeJobForApply, setActiveJobForApply] = useState<JobPosting | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);

  // Persist changes safely to localStorage
  useEffect(() => {
    safeSaveToStorage(STORAGE_KEYS.jobs, jobs);
  }, [jobs]);

  useEffect(() => {
    safeSaveToStorage(STORAGE_KEYS.applications, applications);
  }, [applications]);

  useEffect(() => {
    safeSaveToStorage(STORAGE_KEYS.settings, siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    safeSaveToStorage(STORAGE_KEYS.adminSession, isAdminAuthenticated);
  }, [isAdminAuthenticated]);

  // Clean page switcher that scrolls instantly to the top
  const navigateTo = (pageId: string) => {
    if (!isValidPage(pageId)) return;

    if (pageId === 'admin') {
      if (isAdminAuthenticated) {
        setActivePage('admin');
        window.scrollTo(0, 0);
      } else {
        setIsAdminLoginOpen(true);
      }
      return;
    }

    setActivePage(pageId);
    window.scrollTo(0, 0);
  };

  // Count jobs per department from live jobs state
  const jobCountsByDepartment = useMemo(() => {
    const counts: Record<DepartmentId, number> = {
      'Technology & IT': 0,
      'Digital Marketing': 0,
      'Data Analytics': 0,
      'Sales & Distribution': 0,
      'Customer Support': 0,
      'Finance & Operations': 0,
    };
    for (const job of jobs) {
      counts[job.department] = (counts[job.department] ?? 0) + 1;
    }
    return counts;
  }, [jobs]);

  const activeCitiesCount = useMemo(() => {
    return new Set(jobs.map((job) => job.location)).size;
  }, [jobs]);

  const appliedJobIds = useMemo(() => {
    return applications.map((app) => app.jobId);
  }, [applications]);

  // Real-time filtered jobs list
  const filteredJobs = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return jobs.filter((job) => {
      if (selectedDepartment !== 'All' && job.department !== selectedDepartment) {
        return false;
      }
      if (selectedCity !== 'All' && job.location !== selectedCity) {
        return false;
      }
      if (normalizedQuery) {
        const haystack =
          `${job.title} ${job.department} ${job.location} ${job.experience} ${job.jobType} ${job.summary}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });
  }, [jobs, searchQuery, selectedCity, selectedDepartment]);

  // Clicking any department switches straight to the filtered Open Jobs page
  const handleSelectDepartment = (dept: DepartmentId | 'All') => {
    setSelectedDepartment(dept);
    if (dept !== 'All') {
      navigateTo('jobs');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('All');
    setSelectedDepartment('All');
  };

  // Application submission handler (persisted to localStorage)
  const handleApplicationSubmitted = (
    payload: Omit<JobApplication, 'id' | 'submittedAt' | 'status'>
  ) => {
    const submittedAt = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newApplication: JobApplication = {
      ...payload,
      id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      submittedAt,
      status: 'New',
    };

    setApplications((prev) => [newApplication, ...prev]);
  };

  // Admin handlers
  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    safeSaveToStorage(STORAGE_KEYS.adminSession, true);
    setIsAdminLoginOpen(false);
    setActivePage('admin');
    window.scrollTo(0, 0);
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    safeSaveToStorage(STORAGE_KEYS.adminSession, false);
    setActivePage('home');
    window.scrollTo(0, 0);
  };

  const handleAddJob = (payload: Omit<JobPosting, 'id' | 'postedLabel'>) => {
    const newJob: JobPosting = {
      ...payload,
      id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      postedLabel: 'Posted today',
    };
    setJobs((prev) => {
      const next = [newJob, ...prev];
      safeSaveToStorage(STORAGE_KEYS.jobs, next);
      return next;
    });
  };

  const handleUpdateJob = (updatedJob: JobPosting) => {
    setJobs((prev) => {
      const next = prev.map((job) =>
        job.id === updatedJob.id ? updatedJob : job
      );
      safeSaveToStorage(STORAGE_KEYS.jobs, next);
      return next;
    });
  };

  const handleDeleteJob = (jobId: string) => {
    setJobs((prev) => {
      const next = prev.filter((job) => job.id !== jobId);
      safeSaveToStorage(STORAGE_KEYS.jobs, next);
      return next;
    });
  };

  const handleUpdateApplicationStatus = (
    applicationId: string,
    status: ApplicationStatus
  ) => {
    setApplications((prev) => {
      const next = prev.map((app) =>
        app.id === applicationId ? { ...app, status } : app
      );
      safeSaveToStorage(STORAGE_KEYS.applications, next);
      return next;
    });
  };

  const handleDeleteApplication = (applicationId: string) => {
    setApplications((prev) => {
      const next = prev.filter((app) => app.id !== applicationId);
      safeSaveToStorage(STORAGE_KEYS.applications, next);
      return next;
    });
  };

  const handleSaveSettings = (nextSettings: SiteSettings) => {
    setSiteSettings(nextSettings);
    safeSaveToStorage(STORAGE_KEYS.settings, nextSettings);
  };

  const handleResetSettings = () => {
    setSiteSettings(DEFAULT_SITE_SETTINGS);
    safeSaveToStorage(STORAGE_KEYS.settings, DEFAULT_SITE_SETTINGS);
  };

  // Dedicated ADMIN view
  if (activePage === 'admin' && isAdminAuthenticated) {
    return (
      <AdminDashboard
        jobs={jobs}
        applications={applications}
        siteSettings={siteSettings}
        onAddJob={handleAddJob}
        onUpdateJob={handleUpdateJob}
        onDeleteJob={handleDeleteJob}
        onUpdateApplicationStatus={handleUpdateApplicationStatus}
        onDeleteApplication={handleDeleteApplication}
        onSaveSettings={handleSaveSettings}
        onResetSettings={handleResetSettings}
        onBackToSite={() => navigateTo('home')}
        onLogout={handleAdminLogout}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141A29]">
      <Navbar
        activeSection={activePage}
        user={currentUser}
        brandText={siteSettings.brandText}
        logoUrl={siteSettings.logoUrl}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={() => setCurrentUser(null)}
        onNavigate={navigateTo}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            <HeroSection
              heroHeadline={siteSettings.heroHeadline}
              heroSubheadline={siteSettings.heroSubheadline}
              reelBannerText={siteSettings.reelBannerText}
              totalJobs={jobs.length}
              activeCitiesCount={activeCitiesCount}
              searchQuery={searchQuery}
              selectedCity={selectedCity}
              onSearchQueryChange={setSearchQuery}
              onCityChange={setSelectedCity}
              onSearchSubmit={() => navigateTo('jobs')}
              onBrowseJobs={() => navigateTo('jobs')}
            />
            <HomeHighlights
              totalJobs={jobs.length}
              activeCitiesCount={activeCitiesCount}
              onExploreJobs={() => navigateTo('jobs')}
              onViewAbout={() => navigateTo('about')}
            />
          </>
        )}

        {activePage === 'about' && <AboutSection />}

        {activePage === 'departments' && (
          <DepartmentsSection
            selectedDepartment={selectedDepartment}
            jobCounts={jobCountsByDepartment}
            onSelectDepartment={handleSelectDepartment}
          />
        )}

        {activePage === 'jobs' && (
          <JobsSection
            jobs={filteredJobs}
            totalJobs={jobs.length}
            searchQuery={searchQuery}
            selectedCity={selectedCity}
            selectedDepartment={selectedDepartment}
            appliedJobIds={appliedJobIds}
            onSearchQueryChange={setSearchQuery}
            onCityChange={setSelectedCity}
            onDepartmentChange={setSelectedDepartment}
            onApply={(job) => setActiveJobForApply(job)}
            onResetFilters={handleResetFilters}
          />
        )}

        {activePage === 'contact' && (
          <ContactPage siteSettings={siteSettings} />
        )}
      </main>

      <Footer
        siteSettings={siteSettings}
        onNavigate={navigateTo}
        onOpenAdmin={() => navigateTo('admin')}
      />

      <ApplyModal
        job={activeJobForApply}
        user={currentUser}
        onClose={() => setActiveJobForApply(null)}
        onSubmitted={handleApplicationSubmitted}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(user) => setCurrentUser(user)}
        onAdminLoginSuccess={handleAdminLoginSuccess}
      />

      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />
    </div>
  );
}
