export type DepartmentId =
  | 'Technology & IT'
  | 'Digital Marketing'
  | 'Data Analytics'
  | 'Sales & Distribution'
  | 'Customer Support'
  | 'Finance & Operations';

export type JobCity = 'Dhanbad' | 'Ranchi' | 'Mumbai' | 'Delhi' | 'Bengaluru';

export interface DepartmentItem {
  id: DepartmentId;
  title: DepartmentId;
  description: string;
  iconName: 'cpu' | 'megaphone' | 'bar-chart' | 'trending-up' | 'headphones' | 'briefcase';
}

export interface CulturePillar {
  id: string;
  title: string;
  description: string;
  iconName: 'rocket' | 'lightbulb' | 'book-open' | 'heart-handshake';
}

export interface JobPosting {
  id: string;
  title: string;
  department: DepartmentId;
  location: JobCity;
  experience: string;
  jobType: 'Full-time' | 'Internship';
  summary: string;
  postedLabel: string;
}

export interface DemoUser {
  name: string;
  email: string;
}

export type ApplicationStatus = 'New' | 'Shortlisted' | 'Reviewed' | 'Rejected';

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  department: DepartmentId;
  location: JobCity;
  fullName: string;
  email: string;
  phone: string;
  qualification: string;
  currentCity: string;
  resumeName: string;
  submittedAt: string;
  status: ApplicationStatus;
}

export interface SiteSettings {
  heroHeadline: string;
  heroSubheadline: string;
  reelBannerText: string;
  brandText: string;
  logoUrl: string;
  contactEmail: string;
  contactPhone: string;
  disclaimerText: string;
}

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'New',
  'Shortlisted',
  'Reviewed',
  'Rejected',
];

export const DEFAULT_LOGO_URL =
  '/assets/aistudio/Gemini_Generated_Image_85e26544fbcd6af2_d45c07c4.png';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroHeadline: 'Shape the Digital Future with Jio',
  heroSubheadline:
    'Explore exciting career opportunities across India in technology, digital marketing, sales, customer support, and data analytics.',
  reelBannerText: 'Careers Reel 2026',
  brandText: 'Jio Careers',
  logoUrl: DEFAULT_LOGO_URL,
  contactEmail: 'careers-demo@example.com',
  contactPhone: '+91 1800-000-0000 (Demo Helpline)',
  disclaimerText:
    'Note: This is a demo project created for educational and learning purposes only. Not an official Jio website.',
};

export const STORAGE_KEYS = {
  jobs: 'jio_careers_demo_jobs_v1',
  applications: 'jio_careers_demo_applications_v1',
  settings: 'jio_careers_demo_settings_v1',
  adminSession: 'jio_careers_demo_admin_session_v1',
} as const;

export function safeLoadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return (parsed as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export function safeSaveToStorage<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const CITIES: JobCity[] = ['Dhanbad', 'Ranchi', 'Mumbai', 'Delhi', 'Bengaluru'];

export const QUALIFICATIONS: string[] = [
  '12th Pass / Higher Secondary',
  'Diploma',
  'B.Tech / B.E.',
  'BCA / B.Sc (IT / CS)',
  'BBA / B.Com / B.A.',
  'M.Tech / MCA / M.Sc',
  'MBA / PGDM',
  'Other',
];

export const HERO_IMAGE_URL = '/src/assets/images/hero_careers_campus_1798516407235.jpg';
export const CULTURE_IMAGE_URL = '/src/assets/images/culture_team_collab_1798516406970.jpg';

export const CULTURE_PILLARS: CulturePillar[] = [
  {
    id: 'career-growth',
    title: 'Career Growth',
    description:
      'Structured mentorship, transparent promotion pathways, and opportunities to move across digital business units.',
    iconName: 'rocket',
  },
  {
    id: 'innovation-first',
    title: 'Innovation First',
    description:
      'Work on 5G networks, cloud-native platforms, and nationwide digital products serving hundreds of millions of Indians.',
    iconName: 'lightbulb',
  },
  {
    id: 'flexible-work',
    title: 'Flexible Work & Learning',
    description:
      'Hybrid-friendly schedules in eligible roles alongside dedicated budgets for technical certifications and workshops.',
    iconName: 'book-open',
  },
  {
    id: 'employee-wellbeing',
    title: 'Employee Well-being',
    description:
      'Comprehensive family health coverage, wellness counselling, and an inclusive workplace built on mutual respect.',
    iconName: 'heart-handshake',
  },
];

export const DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'Technology & IT',
    title: 'Technology & IT',
    description: 'Build reliable web platforms, mobile products, and next-generation telecom networks.',
    iconName: 'cpu',
  },
  {
    id: 'Digital Marketing',
    title: 'Digital Marketing',
    description: 'Plan social, search, and content campaigns that connect digital services with millions.',
    iconName: 'megaphone',
  },
  {
    id: 'Data Analytics',
    title: 'Data Analytics',
    description: 'Turn operational and subscriber metrics into clear insights for faster product decisions.',
    iconName: 'bar-chart',
  },
  {
    id: 'Sales & Distribution',
    title: 'Sales & Distribution',
    description: 'Grow retail partnerships, enterprise accounts, and regional market presence across India.',
    iconName: 'trending-up',
  },
  {
    id: 'Customer Support',
    title: 'Customer Support',
    description: 'Deliver prompt, empathetic assistance across voice, chat, and digital service channels.',
    iconName: 'headphones',
  },
  {
    id: 'Finance & Operations',
    title: 'Finance & Operations',
    description: 'Support hiring programs, vendor coordination, financial planning, and daily operations.',
    iconName: 'briefcase',
  },
];

export const JOBS: JobPosting[] = [
  {
    id: 'job-dme-01',
    title: 'Digital Marketing Executive',
    department: 'Digital Marketing',
    location: 'Mumbai',
    experience: '0–2 yrs',
    jobType: 'Full-time',
    summary:
      'Run performance campaigns, coordinate social content calendars, and monitor search engagement across regional audiences.',
    postedLabel: 'Posted 2 days ago',
  },
  {
    id: 'job-jda-02',
    title: 'Junior Data Analyst',
    department: 'Data Analytics',
    location: 'Bengaluru',
    experience: 'Fresher',
    jobType: 'Full-time',
    summary:
      'Clean datasets, prepare weekly dashboards in SQL and spreadsheets, and help product teams spot customer trends.',
    postedLabel: 'Posted 1 day ago',
  },
  {
    id: 'job-ne-03',
    title: 'Network Engineer',
    department: 'Technology & IT',
    location: 'Dhanbad',
    experience: '1–3 yrs',
    jobType: 'Full-time',
    summary:
      'Maintain regional fiber and wireless nodes, resolve uptime alerts quickly, and support field expansion rollouts.',
    postedLabel: 'Posted 3 days ago',
  },
  {
    id: 'job-sa-04',
    title: 'Sales Associate',
    department: 'Sales & Distribution',
    location: 'Ranchi',
    experience: '0–2 yrs',
    jobType: 'Full-time',
    summary:
      'Guide retail and broadband customers through plans, manage store follow-ups, and build strong local relationships.',
    postedLabel: 'Posted 4 days ago',
  },
  {
    id: 'job-cce-05',
    title: 'Customer Care Executive',
    department: 'Customer Support',
    location: 'Dhanbad',
    experience: 'Fresher',
    jobType: 'Full-time',
    summary:
      'Assist subscribers with billing, recharge, and connectivity questions through clear, courteous phone and chat support.',
    postedLabel: 'Posted 2 days ago',
  },
  {
    id: 'job-fwd-06',
    title: 'Frontend Web Developer',
    department: 'Technology & IT',
    location: 'Bengaluru',
    experience: '1–3 yrs',
    jobType: 'Full-time',
    summary:
      'Develop fast, accessible React and TypeScript interfaces for self-care portals and responsive internal web tools.',
    postedLabel: 'Posted today',
  },
  {
    id: 'job-hri-07',
    title: 'HR Intern',
    department: 'Finance & Operations',
    location: 'Delhi',
    experience: 'Fresher',
    jobType: 'Internship',
    summary:
      'Coordinate candidate interview schedules, maintain applicant trackers, and support campus onboarding events.',
    postedLabel: 'Posted 5 days ago',
  },
  {
    id: 'job-oc-08',
    title: 'Operations Coordinator',
    department: 'Finance & Operations',
    location: 'Mumbai',
    experience: '0–2 yrs',
    jobType: 'Full-time',
    summary:
      'Track regional dispatch milestones, reconcile partner documentation, and streamline weekly reporting workflows.',
    postedLabel: 'Posted 3 days ago',
  },
];
