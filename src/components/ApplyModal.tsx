import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Upload,
  X,
} from 'lucide-react';
import {
  QUALIFICATIONS,
  type DemoUser,
  type JobApplication,
  type JobPosting,
} from '../data/careersData';

interface ApplyModalProps {
  job: JobPosting | null;
  user: DemoUser | null;
  onClose: () => void;
  onSubmitted: (application: Omit<JobApplication, 'id' | 'submittedAt' | 'status'>) => void;
}

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  qualification: string;
  currentCity: string;
}

type FormErrors = Partial<Record<keyof FormValues | 'resume', string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

export default function ApplyModal({
  job,
  user,
  onClose,
  onSubmitted,
}: ApplyModalProps) {
  const [values, setValues] = useState<FormValues>({
    fullName: '',
    email: '',
    phone: '',
    qualification: '',
    currentCity: '',
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Reset form cleanly whenever a new job modal opens
  useEffect(() => {
    if (job) {
      setValues({
        fullName: user?.name ?? '',
        email: user?.email ?? '',
        phone: '',
        qualification: '',
        currentCity: '',
      });
      setResumeFile(null);
      setErrors({});
      setIsSubmitted(false);
    }
  }, [job, user]);

  // Close modal on Escape key & lock body scroll while open
  useEffect(() => {
    if (!job) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [job, onClose]);

  if (!job) return null;

  const handleFieldChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setResumeFile(null);
      return;
    }

    const lowerName = file.name.toLowerCase();
    const isValidExtension = ALLOWED_EXTENSIONS.some((ext) =>
      lowerName.endsWith(ext)
    );
    if (!isValidExtension) {
      setResumeFile(null);
      setErrors((prev) => ({
        ...prev,
        resume: 'Please upload a .pdf, .doc, or .docx file.',
      }));
      return;
    }

    if (file.size > MAX_RESUME_BYTES) {
      setResumeFile(null);
      setErrors((prev) => ({
        ...prev,
        resume: 'Resume file size must be 5 MB or smaller.',
      }));
      return;
    }

    setResumeFile(file);
    setErrors((prev) => ({ ...prev, resume: undefined }));
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!values.fullName.trim() || values.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    if (!values.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const digitsOnly = values.phone.replace(/\D/g, '');
    if (!digitsOnly) {
      nextErrors.phone = 'Please enter your 10-digit phone number.';
    } else if (digitsOnly.length !== 10) {
      nextErrors.phone = 'Phone number must be exactly 10 digits.';
    }

    if (!values.qualification.trim()) {
      nextErrors.qualification = 'Please select your highest qualification.';
    }

    if (!values.currentCity.trim()) {
      nextErrors.currentCity = 'Please enter your current city.';
    }

    if (!resumeFile) {
      nextErrors.resume = 'Please upload your resume (.pdf, .doc, or .docx).';
    }

    return nextErrors;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitted(true);
    onSubmitted({
      jobId: job.id,
      jobTitle: job.title,
      department: job.department,
      location: job.location,
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.replace(/\D/g, ''),
      qualification: values.qualification,
      currentCity: values.currentCity.trim(),
      resumeName: resumeFile?.name ?? 'resume.pdf',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2885]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#F4F6FA] px-6 py-5">
          <div className="min-w-0">
            <h2
              id="apply-modal-title"
              className="text-xl font-extrabold tracking-tight text-[#0A2885]"
            >
              {job.title}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-slate-600">
              <span className="font-semibold text-[#0F3CC9]">{job.department}</span>
              <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
              <span>{job.location}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0A2885] cursor-pointer"
            aria-label="Close application modal"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-6 py-6">
          {isSubmitted ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-[#0A2885]">
                Application submitted successfully! (Demo Mode)
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                Thank you, <strong className="text-slate-900">{values.fullName}</strong>.
                Your demo application for{' '}
                <strong className="text-[#0F3CC9]">{job.title}</strong> ({job.location})
                has been recorded in this session.
              </p>

              <dl className="mx-auto mt-6 max-w-sm rounded-xl border border-slate-200 bg-[#F4F6FA] p-4 text-left text-xs text-slate-600 space-y-2">
                <div className="flex justify-between gap-3">
                  <dt className="font-semibold text-slate-700">Email</dt>
                  <dd className="truncate text-slate-900">{values.email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="font-semibold text-slate-700">Phone</dt>
                  <dd className="tabular-nums text-slate-900">
                    {values.phone.replace(/\D/g, '')}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="font-semibold text-slate-700">Resume</dt>
                  <dd className="truncate text-slate-900">
                    {resumeFile?.name ?? 'Attached'}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={onClose}
                className="mt-7 inline-flex items-center justify-center rounded-xl bg-[#0F3CC9] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A2885] cursor-pointer"
              >
                Back to Open Jobs
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="apply-full-name"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Full Name <span className="text-[#E42529]">*</span>
                </label>
                <input
                  id="apply-full-name"
                  type="text"
                  value={values.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.fullName)}
                  className={`h-11 w-full rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                    errors.fullName
                      ? 'border-[#E42529] bg-red-50/40'
                      : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                  }`}
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="apply-email"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Email Address <span className="text-[#E42529]">*</span>
                  </label>
                  <input
                    id="apply-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className={`h-11 w-full rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                      errors.email
                        ? 'border-[#E42529] bg-red-50/40'
                        : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                    }`}
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apply-phone"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Phone Number <span className="text-[#E42529]">*</span>
                  </label>
                  <input
                    id="apply-phone"
                    type="tel"
                    inputMode="numeric"
                    value={values.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="10-digit mobile number"
                    aria-invalid={Boolean(errors.phone)}
                    className={`h-11 w-full rounded-xl border px-3.5 text-sm tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors ${
                      errors.phone
                        ? 'border-[#E42529] bg-red-50/40'
                        : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                    }`}
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Qualification & City */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="apply-qualification"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Highest Qualification <span className="text-[#E42529]">*</span>
                  </label>
                  <select
                    id="apply-qualification"
                    value={values.qualification}
                    onChange={(e) =>
                      handleFieldChange('qualification', e.target.value)
                    }
                    aria-invalid={Boolean(errors.qualification)}
                    className={`h-11 w-full rounded-xl border px-3 text-sm text-slate-900 transition-colors cursor-pointer ${
                      errors.qualification
                        ? 'border-[#E42529] bg-red-50/40'
                        : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                    }`}
                  >
                    <option value="">Select qualification</option>
                    {QUALIFICATIONS.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                  {errors.qualification && (
                    <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.qualification}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apply-city"
                    className="mb-1.5 block text-sm font-semibold text-slate-800"
                  >
                    Current City <span className="text-[#E42529]">*</span>
                  </label>
                  <input
                    id="apply-city"
                    type="text"
                    value={values.currentCity}
                    onChange={(e) =>
                      handleFieldChange('currentCity', e.target.value)
                    }
                    placeholder="e.g., Dhanbad, Mumbai"
                    aria-invalid={Boolean(errors.currentCity)}
                    className={`h-11 w-full rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                      errors.currentCity
                        ? 'border-[#E42529] bg-red-50/40'
                        : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                    }`}
                  />
                  {errors.currentCity && (
                    <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.currentCity}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Resume Upload */}
              <div>
                <label
                  htmlFor="apply-resume"
                  className="mb-1.5 block text-sm font-semibold text-slate-800"
                >
                  Resume Upload (.pdf, .doc, .docx){' '}
                  <span className="text-[#E42529]">*</span>
                </label>

                <label
                  htmlFor="apply-resume"
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-4 transition-colors ${
                    errors.resume
                      ? 'border-[#E42529] bg-red-50/40'
                      : resumeFile
                      ? 'border-[#0F3CC9] bg-[#EBF0FC]/60'
                      : 'border-slate-300 bg-[#F4F6FA]/70 hover:border-[#0F3CC9] hover:bg-[#EBF0FC]/40'
                  }`}
                >
                  <input
                    id="apply-resume"
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#0F3CC9] shadow-xs">
                    {resumeFile ? (
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {resumeFile ? (
                      <>
                        <p className="truncate text-sm font-semibold text-[#0A2885]">
                          {resumeFile.name}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {(resumeFile.size / 1024).toFixed(0)} KB · Click to replace
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-slate-800">
                          Click to select your resume file
                        </p>
                        <p className="text-xs text-slate-500">
                          Accepted: PDF, DOC, DOCX (max 5 MB)
                        </p>
                      </>
                    )}
                  </div>
                </label>

                {errors.resume && (
                  <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.resume}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-[#E42529] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#C81E22] cursor-pointer"
                >
                  Submit Application
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
