import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Inbox,
  LayoutDashboard,
  Lock,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  APPLICATION_STATUSES,
  CITIES,
  DEFAULT_SITE_SETTINGS,
  DEPARTMENTS,
  type ApplicationStatus,
  type DepartmentId,
  type JobApplication,
  type JobCity,
  type JobPosting,
  type SiteSettings,
} from '../data/careersData';

type AdminTab = 'overview' | 'jobs' | 'applications' | 'settings';

interface AdminDashboardProps {
  jobs: JobPosting[];
  applications: JobApplication[];
  siteSettings: SiteSettings;
  onAddJob: (job: Omit<JobPosting, 'id' | 'postedLabel'>) => void;
  onUpdateJob: (job: JobPosting) => void;
  onDeleteJob: (jobId: string) => void;
  onUpdateApplicationStatus: (applicationId: string, status: ApplicationStatus) => void;
  onDeleteApplication: (applicationId: string) => void;
  onSaveSettings: (settings: SiteSettings) => void;
  onResetSettings: () => void;
  onBackToSite: () => void;
  onLogout: () => void;
}

interface JobFormState {
  title: string;
  department: DepartmentId;
  location: JobCity;
  experience: string;
  jobType: 'Full-time' | 'Internship';
  summary: string;
}

type JobFormErrors = Partial<Record<keyof JobFormState, string>>;

interface SettingsErrors {
  heroHeadline?: string;
  heroSubheadline?: string;
  reelBannerText?: string;
  brandText?: string;
  contactEmail?: string;
  contactPhone?: string;
  disclaimerText?: string;
  logo?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_LOGO_BYTES = 1.5 * 1024 * 1024; // 1.5 MB for safe localStorage persistence

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  New: 'bg-[#EBF0FC] text-[#0F3CC9] border-[#0F3CC9]/25',
  Shortlisted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Reviewed: 'bg-amber-50 text-amber-800 border-amber-200',
  Rejected: 'bg-red-50 text-[#E42529] border-red-200',
};

const EMPTY_JOB_FORM: JobFormState = {
  title: '',
  department: 'Technology & IT',
  location: 'Mumbai',
  experience: '0–2 yrs',
  jobType: 'Full-time',
  summary: '',
};

export default function AdminDashboard({
  jobs,
  applications,
  siteSettings,
  onAddJob,
  onUpdateJob,
  onDeleteJob,
  onUpdateApplicationStatus,
  onDeleteApplication,
  onSaveSettings,
  onResetSettings,
  onBackToSite,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [logoError, setLogoError] = useState(false);

  // Job editor modal state
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [jobForm, setJobForm] = useState<JobFormState>(EMPTY_JOB_FORM);
  const [jobFormErrors, setJobFormErrors] = useState<JobFormErrors>({});

  // Inline confirmation IDs
  const [confirmDeleteJobId, setConfirmDeleteJobId] = useState<string | null>(null);
  const [confirmDeleteAppId, setConfirmDeleteAppId] = useState<string | null>(null);
  const [confirmResetSettings, setConfirmResetSettings] = useState(false);

  // Feedback banner & inline settings save status
  const [feedback, setFeedback] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsHasFormError, setSettingsHasFormError] = useState(false);

  // Site settings draft state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  const [settingsErrors, setSettingsErrors] = useState<SettingsErrors>({});
  const [previewLogoError, setPreviewLogoError] = useState(false);

  useEffect(() => {
    setSettingsDraft(siteSettings);
    setLogoError(false);
    setPreviewLogoError(false);
  }, [siteSettings]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (!settingsSaved) return;
    const timer = window.setTimeout(() => setSettingsSaved(false), 3000);
    return () => window.clearTimeout(timer);
  }, [settingsSaved]);

  const activeCitiesCount = useMemo(() => {
    return new Set(jobs.map((job) => job.location)).size;
  }, [jobs]);

  const newApplicationsCount = useMemo(() => {
    return applications.filter((app) => app.status === 'New').length;
  }, [applications]);

  // Open modal for adding or editing a job
  const openAddJobModal = () => {
    setEditingJob(null);
    setJobForm(EMPTY_JOB_FORM);
    setJobFormErrors({});
    setJobModalOpen(true);
  };

  const openEditJobModal = (job: JobPosting) => {
    setEditingJob(job);
    setJobForm({
      title: job.title,
      department: job.department,
      location: job.location,
      experience: job.experience,
      jobType: job.jobType,
      summary: job.summary,
    });
    setJobFormErrors({});
    setJobModalOpen(true);
  };

  const closeJobModal = () => {
    setJobModalOpen(false);
    setEditingJob(null);
    setJobFormErrors({});
  };

  const handleJobFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors: JobFormErrors = {};

    if (!jobForm.title.trim() || jobForm.title.trim().length < 2) {
      errors.title = 'Please enter a job title.';
    }
    if (!jobForm.experience.trim()) {
      errors.experience = 'Please enter required experience (e.g., Fresher, 0–2 yrs).';
    }
    if (!jobForm.summary.trim() || jobForm.summary.trim().length < 15) {
      errors.summary = 'Please write a short description (at least 15 characters).';
    }

    if (Object.keys(errors).length > 0) {
      setJobFormErrors(errors);
      return;
    }

    if (editingJob) {
      onUpdateJob({
        ...editingJob,
        title: jobForm.title.trim(),
        department: jobForm.department,
        location: jobForm.location,
        experience: jobForm.experience.trim(),
        jobType: jobForm.jobType,
        summary: jobForm.summary.trim(),
      });
      setFeedback(`Changes saved successfully! Updated "${jobForm.title.trim()}".`);
    } else {
      onAddJob({
        title: jobForm.title.trim(),
        department: jobForm.department,
        location: jobForm.location,
        experience: jobForm.experience.trim(),
        jobType: jobForm.jobType,
        summary: jobForm.summary.trim(),
      });
      setFeedback(`Changes saved successfully! Added "${jobForm.title.trim()}".`);
    }

    closeJobModal();
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setSettingsErrors((prev) => ({
        ...prev,
        logo: 'Please upload a valid image file (PNG, JPG, SVG, or WebP).',
      }));
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      setSettingsErrors((prev) => ({
        ...prev,
        logo: 'Logo image must be 1.5 MB or smaller for local storage.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSettingsDraft((prev) => ({ ...prev, logoUrl: reader.result as string }));
        setPreviewLogoError(false);
        setSettingsErrors((prev) => ({ ...prev, logo: undefined }));
      }
    };
    reader.onerror = () => {
      setSettingsErrors((prev) => ({
        ...prev,
        logo: 'Could not read the selected image file.',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSettingsSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errors: SettingsErrors = {};

    if (!settingsDraft.heroHeadline.trim()) {
      errors.heroHeadline = 'Hero headline cannot be empty.';
    }
    if (!settingsDraft.heroSubheadline.trim()) {
      errors.heroSubheadline = 'Hero subheadline cannot be empty.';
    }
    if (!settingsDraft.reelBannerText.trim()) {
      errors.reelBannerText = 'Reel / banner title & year cannot be empty.';
    }
    if (!settingsDraft.brandText.trim()) {
      errors.brandText = 'Brand text cannot be empty.';
    }
    if (
      !settingsDraft.contactEmail.trim() ||
      !EMAIL_REGEX.test(settingsDraft.contactEmail.trim())
    ) {
      errors.contactEmail = 'Please enter a valid contact email.';
    }
    if (!settingsDraft.contactPhone.trim()) {
      errors.contactPhone = 'Contact phone cannot be empty.';
    }
    if (!settingsDraft.disclaimerText.trim()) {
      errors.disclaimerText = 'Disclaimer note cannot be empty.';
    }

    if (Object.keys(errors).length > 0) {
      setSettingsErrors(errors);
      setSettingsSaved(false);
      setSettingsHasFormError(true);
      return;
    }

    setSettingsErrors({});
    setSettingsHasFormError(false);
    onSaveSettings({
      heroHeadline: settingsDraft.heroHeadline.trim(),
      heroSubheadline: settingsDraft.heroSubheadline.trim(),
      reelBannerText: settingsDraft.reelBannerText.trim(),
      brandText: settingsDraft.brandText.trim(),
      logoUrl: settingsDraft.logoUrl.trim(),
      contactEmail: settingsDraft.contactEmail.trim(),
      contactPhone: settingsDraft.contactPhone.trim(),
      disclaimerText: settingsDraft.disclaimerText.trim(),
    });
    setSettingsSaved(true);
    setFeedback('Changes saved successfully!');
  };

  const handleResetConfirm = () => {
    onResetSettings();
    setSettingsDraft(DEFAULT_SITE_SETTINGS);
    setSettingsErrors({});
    setSettingsHasFormError(false);
    setPreviewLogoError(false);
    setConfirmResetSettings(false);
    setSettingsSaved(true);
    setFeedback('Changes saved successfully! Defaults restored.');
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'jobs', label: 'Manage Jobs', icon: Briefcase, badge: jobs.length },
    { id: 'applications', label: 'Applications Received', icon: Inbox, badge: applications.length },
    { id: 'settings', label: 'Site Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6FA] text-[#141A29]">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {siteSettings.logoUrl && !logoError ? (
              <img
                src={siteSettings.logoUrl}
                alt={siteSettings.brandText}
                onError={() => setLogoError(true)}
                className="h-8 w-auto shrink-0 object-contain sm:h-9"
              />
            ) : (
              <span className="text-lg font-extrabold tracking-tight text-[#0A2885] whitespace-nowrap">
                {siteSettings.brandText}
              </span>
            )}
            <span className="hidden h-5 w-px bg-slate-200 sm:block" aria-hidden="true" />
            <span className="hidden text-sm font-semibold text-[#0F3CC9] whitespace-nowrap sm:inline">
              Admin Panel
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#0F3CC9]/30 bg-white px-3 text-xs font-semibold text-[#0F3CC9] transition-colors hover:bg-[#EBF0FC] sm:px-4 sm:text-sm whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Live Website</span>
              <span className="sm:hidden">Live Site</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#E42529] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#C81E22] sm:px-4 sm:text-sm whitespace-nowrap cursor-pointer"
            >
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Lock Admin</span>
              <span className="sm:hidden">Lock</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8 lg:py-8">
        {/* Sidebar (Desktop) / Horizontal Tabs (Mobile & Tablet) */}
        <aside className="w-full shrink-0 lg:w-64">
          <nav
            aria-label="Admin navigation"
            className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xs lg:flex-col lg:overflow-visible lg:p-3"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer lg:w-full ${
                    isActive
                      ? 'bg-[#0F3CC9] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-[#F4F6FA] hover:text-[#0F3CC9]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EBF0FC] text-[#0F3CC9]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 hidden rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 lg:block">
            <p className="font-bold text-[#0A2885]">Auto-Synced Demo Storage</p>
            <p className="mt-1">
              All job listings, candidate applications, and site settings are
              saved locally in your browser via <span className="font-semibold">localStorage</span> and reflect immediately on the live site.
            </p>
          </div>
        </aside>

        {/* Active Panel Content */}
        <main className="min-w-0 flex-1 space-y-6">
          {feedback && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{feedback}</span>
              </span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2885] sm:text-3xl">
                  Dashboard Overview
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Live summary of your Jio Careers demo portal content and submissions.
                </p>
              </div>

              {/* 4 Summary Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Total Open Jobs',
                    value: jobs.length,
                    icon: Briefcase,
                    helper: 'Live on careers page',
                  },
                  {
                    label: 'Total Departments',
                    value: DEPARTMENTS.length,
                    icon: Building2,
                    helper: 'Active categories',
                  },
                  {
                    label: 'Applications Received',
                    value: applications.length,
                    icon: Inbox,
                    helper: `${newApplicationsCount} marked New`,
                  },
                  {
                    label: 'Active Cities',
                    value: activeCitiesCount,
                    icon: MapPin,
                    helper: 'Hiring locations',
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-500">
                          {stat.label}
                        </p>
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF0FC] text-[#0F3CC9]">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </div>
                      </div>
                      <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums text-[#0A2885]">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{stat.helper}</p>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions & Recent Applications */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
                  <h2 className="text-base font-bold text-[#0A2885]">
                    Quick Actions
                  </h2>
                  <div className="mt-4 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('jobs');
                        openAddJobModal();
                      }}
                      className="flex w-full items-center justify-between rounded-xl bg-[#E42529] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C81E22] cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add New Job Listing
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('applications')}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-[#F4F6FA] px-4 py-3 text-sm font-semibold text-[#0A2885] transition-colors hover:border-[#0F3CC9]/40 hover:bg-[#EBF0FC] cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Inbox className="h-4 w-4 text-[#0F3CC9]" aria-hidden="true" />
                        Review Applications ({applications.length})
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-[#F4F6FA] px-4 py-3 text-sm font-semibold text-[#0A2885] transition-colors hover:border-[#0F3CC9]/40 hover:bg-[#EBF0FC] cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Settings className="h-4 w-4 text-[#0F3CC9]" aria-hidden="true" />
                        Edit Hero, Logo &amp; Footer
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#0A2885]">
                      Recent Applications
                    </h2>
                    {applications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('applications')}
                        className="text-xs font-semibold text-[#0F3CC9] hover:underline cursor-pointer"
                      >
                        View all
                      </button>
                    )}
                  </div>

                  {applications.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-[#F4F6FA] p-8 text-center">
                      <p className="text-sm font-semibold text-slate-700">
                        No applications submitted yet
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Submit the &ldquo;Apply Now&rdquo; form on the live site to see candidates appear here automatically.
                      </p>
                    </div>
                  ) : (
                    <ul className="mt-4 divide-y divide-slate-100">
                      {applications.slice(0, 4).map((app) => (
                        <li
                          key={app.id}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#0A2885]">
                              {app.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {app.jobTitle} · {app.currentCity}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[app.status]}`}
                          >
                            {app.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE JOBS */}
          {activeTab === 'jobs' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2885]">
                    Manage Jobs
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Add, edit, or delete job listings. Changes sync immediately to the live Open Jobs grid.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddJobModal}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#E42529] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#C81E22] sm:self-auto whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add New Job</span>
                </button>
              </div>

              {jobs.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                  <p className="text-base font-bold text-[#0A2885]">
                    No job listings available
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Add your first role to display it on the live Jio Careers page.
                  </p>
                  <button
                    type="button"
                    onClick={openAddJobModal}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#E42529] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C81E22] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add New Job</span>
                  </button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="border-b border-slate-200 bg-[#F4F6FA] text-xs font-bold text-[#0A2885]">
                        <tr>
                          <th className="px-5 py-3.5">Job Title</th>
                          <th className="px-4 py-3.5">Department</th>
                          <th className="px-4 py-3.5">Location</th>
                          <th className="px-4 py-3.5">Experience</th>
                          <th className="px-4 py-3.5">Type</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {jobs.map((job) => {
                          const isConfirming = confirmDeleteJobId === job.id;
                          return (
                            <tr key={job.id} className="hover:bg-[#F4F6FA]/60 transition-colors">
                              <td className="px-5 py-4">
                                <p className="font-bold text-[#0A2885]">{job.title}</p>
                                <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                                  {job.summary}
                                </p>
                              </td>
                              <td className="px-4 py-4">
                                <span className="inline-block rounded-full bg-[#EBF0FC] px-2.5 py-1 text-xs font-semibold text-[#0F3CC9] whitespace-nowrap">
                                  {job.department}
                                </span>
                              </td>
                              <td className="px-4 py-4 font-medium text-slate-700 whitespace-nowrap">
                                {job.location}
                              </td>
                              <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                                {job.experience}
                              </td>
                              <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                                {job.jobType}
                              </td>
                              <td className="px-5 py-4 text-right whitespace-nowrap">
                                {isConfirming ? (
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteJob(job.id);
                                        setConfirmDeleteJobId(null);
                                        setFeedback(`Deleted "${job.title}".`);
                                      }}
                                      className="rounded-lg bg-[#E42529] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#C81E22] cursor-pointer"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteJobId(null)}
                                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => openEditJobModal(job)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F3CC9] transition-colors hover:border-[#0F3CC9]/40 hover:bg-[#EBF0FC] cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteJobId(job.id)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#E42529] transition-colors hover:border-[#E42529]/40 hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Delete</span>
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: APPLICATIONS RECEIVED */}
          {activeTab === 'applications' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2885]">
                  Applications Received
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Review submitted candidate applications, update review status, or remove entries.
                </p>
              </div>

              {applications.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF0FC] text-[#0F3CC9]">
                    <Inbox className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-[#0A2885]">
                    No applications yet
                  </h2>
                  <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                    When someone submits the &ldquo;Apply Now&rdquo; form on the live website, their details and resume filename will appear here automatically.
                  </p>
                  <button
                    type="button"
                    onClick={onBackToSite}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F3CC9] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2885] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Go to Live Site</span>
                  </button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left text-sm">
                      <thead className="border-b border-slate-200 bg-[#F4F6FA] text-xs font-bold text-[#0A2885]">
                        <tr>
                          <th className="px-5 py-3.5">Candidate</th>
                          <th className="px-4 py-3.5">Applied Job</th>
                          <th className="px-4 py-3.5">Contact</th>
                          <th className="px-4 py-3.5">Qualification &amp; City</th>
                          <th className="px-4 py-3.5">Resume</th>
                          <th className="px-4 py-3.5">Status</th>
                          <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {applications.map((app) => {
                          const isConfirming = confirmDeleteAppId === app.id;
                          return (
                            <tr key={app.id} className="align-top hover:bg-[#F4F6FA]/50 transition-colors">
                              <td className="px-5 py-4">
                                <p className="font-bold text-[#0A2885]">{app.fullName}</p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  {app.submittedAt}
                                </p>
                              </td>
                              <td className="px-4 py-4">
                                <p className="font-semibold text-slate-800">{app.jobTitle}</p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  {app.department} · {app.location}
                                </p>
                              </td>
                              <td className="px-4 py-4 text-xs text-slate-700">
                                <p>{app.email}</p>
                                <p className="mt-0.5 tabular-nums text-slate-500">{app.phone}</p>
                              </td>
                              <td className="px-4 py-4 text-xs text-slate-700">
                                <p>{app.qualification}</p>
                                <p className="mt-0.5 text-slate-500">{app.currentCity}</p>
                              </td>
                              <td className="px-4 py-4">
                                <span className="inline-flex max-w-[160px] items-center gap-1.5 text-xs font-medium text-[#0F3CC9]">
                                  <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span className="truncate" title={app.resumeName}>
                                    {app.resumeName}
                                  </span>
                                </span>
                              </td>
                              <td className="px-4 py-4">
                                <label htmlFor={`status-${app.id}`} className="sr-only">
                                  Update status for {app.fullName}
                                </label>
                                <select
                                  id={`status-${app.id}`}
                                  value={app.status}
                                  onChange={(e) => {
                                    onUpdateApplicationStatus(
                                      app.id,
                                      e.target.value as ApplicationStatus
                                    );
                                    setFeedback(
                                      `Status for ${app.fullName} updated to ${e.target.value}.`
                                    );
                                  }}
                                  className={`h-8 rounded-lg border px-2 text-xs font-semibold cursor-pointer ${STATUS_STYLES[app.status]}`}
                                >
                                  {APPLICATION_STATUSES.map((status) => (
                                    <option key={status} value={status} className="bg-white text-slate-900">
                                      {status}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-5 py-4 text-right whitespace-nowrap">
                                {isConfirming ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteApplication(app.id);
                                        setConfirmDeleteAppId(null);
                                        setFeedback(`Removed application from ${app.fullName}.`);
                                      }}
                                      className="rounded-lg bg-[#E42529] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#C81E22] cursor-pointer"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteAppId(null)}
                                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteAppId(app.id)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#E42529] hover:border-[#E42529]/40 hover:bg-red-50 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Delete</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SITE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#0A2885]">
                  Site Settings
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Update your Hero banner copy, logo, footer contact info, and demo disclaimer note without editing code.
                </p>
              </div>

              <form
                onSubmit={handleSettingsSubmit}
                noValidate
                className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                {/* Hero Content */}
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-[#0A2885]">
                    Hero Section Copy
                  </h2>

                  <div>
                    <label
                      htmlFor="settings-reel-banner"
                      className="mb-1.5 block text-sm font-semibold text-slate-800"
                    >
                      Reel / Banner Title &amp; Year (e.g., 2026 / 2027){' '}
                      <span className="text-[#E42529]">*</span>
                    </label>
                    <input
                      id="settings-reel-banner"
                      type="text"
                      value={settingsDraft.reelBannerText}
                      onChange={(e) => {
                        setSettingsDraft((prev) => ({
                          ...prev,
                          reelBannerText: e.target.value,
                        }));
                        if (settingsErrors.reelBannerText) {
                          setSettingsErrors((prev) => ({
                            ...prev,
                            reelBannerText: undefined,
                          }));
                        }
                      }}
                      placeholder="e.g., Careers Reel 2026"
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                    />
                    {settingsErrors.reelBannerText && (
                      <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{settingsErrors.reelBannerText}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="settings-hero-headline"
                      className="mb-1.5 block text-sm font-semibold text-slate-800"
                    >
                      Hero Headline <span className="text-[#E42529]">*</span>
                    </label>
                    <input
                      id="settings-hero-headline"
                      type="text"
                      value={settingsDraft.heroHeadline}
                      onChange={(e) => {
                        setSettingsDraft((prev) => ({
                          ...prev,
                          heroHeadline: e.target.value,
                        }));
                        if (settingsErrors.heroHeadline) {
                          setSettingsErrors((prev) => ({ ...prev, heroHeadline: undefined }));
                        }
                      }}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                    />
                    {settingsErrors.heroHeadline && (
                      <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{settingsErrors.heroHeadline}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="settings-hero-subheadline"
                      className="mb-1.5 block text-sm font-semibold text-slate-800"
                    >
                      Hero Subheadline <span className="text-[#E42529]">*</span>
                    </label>
                    <textarea
                      id="settings-hero-subheadline"
                      rows={3}
                      value={settingsDraft.heroSubheadline}
                      onChange={(e) => {
                        setSettingsDraft((prev) => ({
                          ...prev,
                          heroSubheadline: e.target.value,
                        }));
                        if (settingsErrors.heroSubheadline) {
                          setSettingsErrors((prev) => ({
                            ...prev,
                            heroSubheadline: undefined,
                          }));
                        }
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                    />
                    {settingsErrors.heroSubheadline && (
                      <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{settingsErrors.heroSubheadline}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Branding & Logo */}
                <div className="space-y-4 border-t border-slate-100 pt-6">
                  <h2 className="text-base font-bold text-[#0A2885]">
                    Navbar Branding &amp; Logo
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="settings-brand-text"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Navbar Brand Text (Alt / Fallback){' '}
                        <span className="text-[#E42529]">*</span>
                      </label>
                      <input
                        id="settings-brand-text"
                        type="text"
                        value={settingsDraft.brandText}
                        onChange={(e) => {
                          setSettingsDraft((prev) => ({
                            ...prev,
                            brandText: e.target.value,
                          }));
                          if (settingsErrors.brandText) {
                            setSettingsErrors((prev) => ({
                              ...prev,
                              brandText: undefined,
                            }));
                          }
                        }}
                        className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                      />
                      {settingsErrors.brandText && (
                        <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{settingsErrors.brandText}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="settings-logo-url"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Logo Image URL
                      </label>
                      <input
                        id="settings-logo-url"
                        type="text"
                        value={settingsDraft.logoUrl}
                        onChange={(e) => {
                          setSettingsDraft((prev) => ({
                            ...prev,
                            logoUrl: e.target.value,
                          }));
                          setPreviewLogoError(false);
                        }}
                        placeholder="Leave empty to display Brand Text"
                        className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                      />
                    </div>
                  </div>

                  {/* Logo Preview & Local Upload */}
                  <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-[#F4F6FA] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 min-w-[120px] items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                        {settingsDraft.logoUrl && !previewLogoError ? (
                          <img
                            src={settingsDraft.logoUrl}
                            alt="Logo preview"
                            onError={() => setPreviewLogoError(true)}
                            className="h-9 w-auto object-contain"
                          />
                        ) : (
                          <span className="text-sm font-extrabold text-[#0A2885]">
                            {settingsDraft.brandText || 'Brand Text'}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600">
                        <p className="font-semibold text-slate-800">Current Preview</p>
                        <p className="mt-0.5">Upload a PNG/JPG/SVG (max 1.5 MB)</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#0F3CC9]/30 bg-white px-3.5 text-xs font-semibold text-[#0F3CC9] transition-colors hover:bg-[#EBF0FC]">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="sr-only"
                        />
                      </label>

                      {settingsDraft.logoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setSettingsDraft((prev) => ({ ...prev, logoUrl: '' }));
                            setPreviewLogoError(false);
                          }}
                          className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Use Text
                        </button>
                      )}
                    </div>
                  </div>
                  {settingsErrors.logo && (
                    <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{settingsErrors.logo}</span>
                    </p>
                  )}
                </div>

                {/* Footer Info */}
                <div className="space-y-4 border-t border-slate-100 pt-6">
                  <h2 className="text-base font-bold text-[#0A2885]">
                    Footer Contact &amp; Disclaimer
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="settings-contact-email"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Contact Email <span className="text-[#E42529]">*</span>
                      </label>
                      <input
                        id="settings-contact-email"
                        type="email"
                        value={settingsDraft.contactEmail}
                        onChange={(e) => {
                          setSettingsDraft((prev) => ({
                            ...prev,
                            contactEmail: e.target.value,
                          }));
                          if (settingsErrors.contactEmail) {
                            setSettingsErrors((prev) => ({
                              ...prev,
                              contactEmail: undefined,
                            }));
                          }
                        }}
                        className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                      />
                      {settingsErrors.contactEmail && (
                        <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{settingsErrors.contactEmail}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="settings-contact-phone"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Contact Phone <span className="text-[#E42529]">*</span>
                      </label>
                      <input
                        id="settings-contact-phone"
                        type="text"
                        value={settingsDraft.contactPhone}
                        onChange={(e) => {
                          setSettingsDraft((prev) => ({
                            ...prev,
                            contactPhone: e.target.value,
                          }));
                          if (settingsErrors.contactPhone) {
                            setSettingsErrors((prev) => ({
                              ...prev,
                              contactPhone: undefined,
                            }));
                          }
                        }}
                        className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                      />
                      {settingsErrors.contactPhone && (
                        <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{settingsErrors.contactPhone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="settings-disclaimer"
                      className="mb-1.5 block text-sm font-semibold text-slate-800"
                    >
                      Demo Disclaimer Note <span className="text-[#E42529]">*</span>
                    </label>
                    <textarea
                      id="settings-disclaimer"
                      rows={2}
                      value={settingsDraft.disclaimerText}
                      onChange={(e) => {
                        setSettingsDraft((prev) => ({
                          ...prev,
                          disclaimerText: e.target.value,
                        }));
                        if (settingsErrors.disclaimerText) {
                          setSettingsErrors((prev) => ({
                            ...prev,
                            disclaimerText: undefined,
                          }));
                        }
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                    />
                    {settingsErrors.disclaimerText && (
                      <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{settingsErrors.disclaimerText}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {confirmResetSettings ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-700">
                          Restore default text &amp; logo?
                        </span>
                        <button
                          type="button"
                          onClick={handleResetConfirm}
                          className="rounded-lg bg-[#0A2885] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F3CC9] cursor-pointer"
                        >
                          Yes, Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetSettings(false)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmResetSettings(true)}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>Reset to Default</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    {settingsSaved && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>Changes saved successfully!</span>
                      </span>
                    )}

                    {settingsHasFormError && Object.keys(settingsErrors).length > 0 && (
                      <span
                        role="alert"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#E42529]"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Please fix the highlighted fields.</span>
                      </span>
                    )}

                    <button
                      type="submit"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#E42529] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#C81E22] whitespace-nowrap cursor-pointer"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Job Modal */}
      {jobModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2885]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="job-editor-title"
          onClick={closeJobModal}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-[#F4F6FA] px-6 py-4">
              <h2
                id="job-editor-title"
                className="text-lg font-extrabold tracking-tight text-[#0A2885]"
              >
                {editingJob ? `Edit Job: ${editingJob.title}` : 'Add New Job Listing'}
              </h2>
              <button
                type="button"
                onClick={closeJobModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-[#0A2885] cursor-pointer"
                aria-label="Close job form modal"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form
              onSubmit={handleJobFormSubmit}
              noValidate
              className="overflow-y-auto space-y-4 px-6 py-5"
            >
              <div>
                <label
                  htmlFor="job-form-title"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Job Title <span className="text-[#E42529]">*</span>
                </label>
                <input
                  id="job-form-title"
                  type="text"
                  value={jobForm.title}
                  onChange={(e) => {
                    setJobForm((prev) => ({ ...prev, title: e.target.value }));
                    if (jobFormErrors.title) {
                      setJobFormErrors((prev) => ({ ...prev, title: undefined }));
                    }
                  }}
                  placeholder="e.g., Cloud Support Engineer"
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                />
                {jobFormErrors.title && (
                  <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{jobFormErrors.title}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="job-form-dept"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Department
                  </label>
                  <select
                    id="job-form-dept"
                    value={jobForm.department}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        department: e.target.value as DepartmentId,
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F3CC9] cursor-pointer"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="job-form-location"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Location
                  </label>
                  <select
                    id="job-form-location"
                    value={jobForm.location}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        location: e.target.value as JobCity,
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F3CC9] cursor-pointer"
                  >
                    {CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="job-form-exp"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Experience <span className="text-[#E42529]">*</span>
                  </label>
                  <input
                    id="job-form-exp"
                    type="text"
                    value={jobForm.experience}
                    onChange={(e) => {
                      setJobForm((prev) => ({ ...prev, experience: e.target.value }));
                      if (jobFormErrors.experience) {
                        setJobFormErrors((prev) => ({
                          ...prev,
                          experience: undefined,
                        }));
                      }
                    }}
                    placeholder="e.g., Fresher, 0–2 yrs, 1–3 yrs"
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                  />
                  {jobFormErrors.experience && (
                    <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{jobFormErrors.experience}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="job-form-type"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Job Type
                  </label>
                  <select
                    id="job-form-type"
                    value={jobForm.jobType}
                    onChange={(e) =>
                      setJobForm((prev) => ({
                        ...prev,
                        jobType: e.target.value as 'Full-time' | 'Internship',
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F3CC9] cursor-pointer"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="job-form-summary"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Short Description <span className="text-[#E42529]">*</span>
                </label>
                <textarea
                  id="job-form-summary"
                  rows={3}
                  value={jobForm.summary}
                  onChange={(e) => {
                    setJobForm((prev) => ({ ...prev, summary: e.target.value }));
                    if (jobFormErrors.summary) {
                      setJobFormErrors((prev) => ({ ...prev, summary: undefined }));
                    }
                  }}
                  placeholder="Briefly describe key responsibilities..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3CC9]"
                />
                {jobFormErrors.summary && (
                  <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{jobFormErrors.summary}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeJobModal}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-[#E42529] px-6 text-sm font-semibold text-white shadow-xs hover:bg-[#C81E22] cursor-pointer"
                >
                  {editingJob ? 'Save Job Changes' : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
