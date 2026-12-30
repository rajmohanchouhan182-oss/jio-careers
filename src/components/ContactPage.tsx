import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import type { SiteSettings } from '../data/careersData';

interface ContactPageProps {
  siteSettings: SiteSettings;
}

interface InquiryFormValues {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

type InquiryErrors = Partial<Record<keyof InquiryFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactPage({ siteSettings }: ContactPageProps) {
  const [values, setValues] = useState<InquiryFormValues>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const handleFieldChange = (field: keyof InquiryFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): InquiryErrors => {
    const nextErrors: InquiryErrors = {};

    if (!values.name.trim() || values.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }

    if (!values.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (values.phone.trim()) {
      const digits = values.phone.replace(/\D/g, '');
      if (digits.length !== 10) {
        nextErrors.phone = 'If provided, phone number must be 10 digits.';
      }
    }

    if (!values.subject.trim()) {
      nextErrors.subject = 'Please enter a subject for your inquiry.';
    }

    if (!values.message.trim() || values.message.trim().length < 15) {
      nextErrors.message = 'Please write a short message (at least 15 characters).';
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
    setSubmitted(true);
  };

  const handleReset = () => {
    setValues({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    });
    setErrors({});
    setSubmitted(false);
  };

  return (
    <section className="bg-[#F4F6FA] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="max-w-2xl">
          <h1 className="text-balance text-3xl font-extrabold tracking-tight text-[#0A2885] sm:text-4xl">
            Contact Us
          </h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-slate-600 sm:text-base">
            Have a question about open roles, internships, or the recruitment
            demo portal? Send us a message using the inquiry form below.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Information Column */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold tracking-tight text-[#0A2885]">
                Reach Out to Recruitment Support
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Sample contact details are editable anytime inside the Admin
                Panel under Site Settings.
              </p>

              <dl className="mt-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF0FC] text-[#0F3CC9]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Email</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#0A2885] break-all">
                      {siteSettings.contactEmail}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF0FC] text-[#0F3CC9]">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">Phone</dt>
                    <dd className="mt-0.5 text-sm font-semibold tabular-nums text-[#0A2885]">
                      {siteSettings.contactPhone}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF0FC] text-[#0F3CC9]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500">
                      Campus Address (Sample)
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-slate-700 leading-relaxed">
                      Navi Mumbai, Maharashtra 400701, India
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Educational Demo Disclaimer Card */}
            <div className="rounded-2xl border border-[#0F3CC9]/20 bg-[#EBF0FC]/70 p-5 text-sm leading-relaxed text-[#0A2885]">
              <p className="font-bold">Educational Demo Notice</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                {siteSettings.disclaimerText}
              </p>
            </div>
          </div>

          {/* Contact Inquiry Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#0A2885]">
                    Inquiry sent successfully! (Demo Mode)
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    Thank you, <strong className="text-slate-900">{values.name}</strong>.
                    We recorded your demo message regarding{' '}
                    <strong className="text-[#0F3CC9]">{values.subject}</strong>.
                    No external email was dispatched in demo mode.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-[#0F3CC9] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0A2885] cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-[#0A2885]">
                      Send an Inquiry
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Fields marked with <span className="text-[#E42529]">*</span> are required.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Full Name <span className="text-[#E42529]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={values.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder="Enter your full name"
                        className={`h-11 w-full rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                          errors.name
                            ? 'border-[#E42529] bg-red-50/40'
                            : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                        }`}
                      />
                      {errors.name && (
                        <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Email Address <span className="text-[#E42529]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={values.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        placeholder="you@example.com"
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
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Phone Number (Optional)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="numeric"
                        value={values.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        placeholder="10-digit mobile number"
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

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Subject <span className="text-[#E42529]">*</span>
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={values.subject}
                        onChange={(e) => handleFieldChange('subject', e.target.value)}
                        placeholder="e.g., Internship Inquiry"
                        className={`h-11 w-full rounded-xl border px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                          errors.subject
                            ? 'border-[#E42529] bg-red-50/40'
                            : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                        }`}
                      />
                      {errors.subject && (
                        <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.subject}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-sm font-semibold text-slate-800"
                    >
                      Message <span className="text-[#E42529]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      placeholder="Write your question or feedback..."
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                        errors.message
                          ? 'border-[#E42529] bg-red-50/40'
                          : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                      }`}
                    />
                    {errors.message && (
                      <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#E42529] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#C81E22] sm:w-auto cursor-pointer"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
