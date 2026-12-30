import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  X,
} from 'lucide-react';
import type { DemoUser } from '../data/careersData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: DemoUser) => void;
  onAdminLoginSuccess: () => void;
}

type AuthMode = 'login' | 'register' | 'admin';

interface AuthErrors {
  fullName?: string;
  username?: string;
  email?: string;
  phone?: string;
  password?: string;
  admin?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ADMIN_USERNAME = 'aashtha';
const ADMIN_PASSWORD = 'aashtha123';

export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  onAdminLoginSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUsername('');
      setPassword('');
      setErrors({});
      setSuccessMessage(null);
      setShowPassword(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setUsername('');
    setPassword('');
    setErrors({});
    setSuccessMessage(null);
    setShowPassword(false);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Direct Admin Login tab handling
    if (mode === 'admin') {
      const trimmedUser = username.trim();
      if (!trimmedUser || !password) {
        setErrors({ admin: 'Please enter both username and password.' });
        return;
      }
      if (trimmedUser !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
        setErrors({ admin: 'Invalid username or password. Please try again.' });
        return;
      }
      setErrors({});
      setUsername('');
      setPassword('');
      onClose();
      onAdminLoginSuccess();
      return;
    }

    const nextErrors: AuthErrors = {};

    if (mode === 'register') {
      if (!fullName.trim() || fullName.trim().length < 2) {
        nextErrors.fullName = 'Please enter your full name.';
      }
      const digitsOnly = phone.replace(/\D/g, '');
      if (!digitsOnly) {
        nextErrors.phone = 'Please enter your 10-digit phone number.';
      } else if (digitsOnly.length !== 10) {
        nextErrors.phone = 'Phone number must be exactly 10 digits.';
      }
    }

    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const derivedName =
      mode === 'register'
        ? fullName.trim()
        : email
            .trim()
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());

    const demoUser: DemoUser = {
      name: derivedName || 'Candidate',
      email: email.trim(),
    };

    onAuthSuccess(demoUser);
    setSuccessMessage(
      mode === 'register'
        ? 'Account created successfully! (Demo Mode)'
        : 'Signed in successfully! (Demo Mode)'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2885]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#F4F6FA] px-6 py-5">
          <div>
            <h2
              id="auth-modal-title"
              className="text-xl font-extrabold tracking-tight text-[#0A2885]"
            >
              {mode === 'admin'
                ? 'Admin Login'
                : mode === 'login'
                ? 'Candidate Login'
                : 'Create Candidate Account'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {mode === 'admin'
                ? 'Sign in to manage jobs, applications, and site settings.'
                : 'Demo authentication for educational preview only.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0A2885] cursor-pointer"
            aria-label="Close login modal"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="px-6 py-6">
          {successMessage ? (
            <div className="py-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-[#0A2885]">
                {successMessage}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Your details are now pre-filled when applying for open jobs in
                this session.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[#0F3CC9] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#0A2885] cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            <>
              {/* 3 Segmented Tabs: Login | Register | Admin Login */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-[#F4F6FA] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-[#0F3CC9] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A2885]'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-[#0F3CC9] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A2885]'
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'admin'}
                  onClick={() => switchMode('admin')}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    mode === 'admin'
                      ? 'bg-white text-[#0F3CC9] shadow-xs'
                      : 'text-slate-600 hover:text-[#0A2885]'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Admin Login</span>
                </button>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {mode === 'admin' ? (
                  <>
                    <div>
                      <label
                        htmlFor="auth-admin-username"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Username <span className="text-[#E42529]">*</span>
                      </label>
                      <input
                        id="auth-admin-username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          if (errors.admin) setErrors({});
                        }}
                        placeholder="Enter admin username"
                        className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0F3CC9]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-admin-password"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Password <span className="text-[#E42529]">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="auth-admin-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.admin) setErrors({});
                          }}
                          placeholder="Enter admin password"
                          className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0F3CC9]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F3CC9] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {errors.admin && (
                      <p
                        role="alert"
                        className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#E42529]"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{errors.admin}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#E42529] px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#C81E22] cursor-pointer"
                    >
                      Open Admin Panel
                    </button>
                  </>
                ) : (
                  <>
                    {mode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-full-name"
                          className="mb-1.5 block text-sm font-semibold text-slate-800"
                        >
                          Full Name <span className="text-[#E42529]">*</span>
                        </label>
                        <input
                          id="auth-full-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) {
                              setErrors((prev) => ({ ...prev, fullName: undefined }));
                            }
                          }}
                          placeholder="Enter your full name"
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
                    )}

                    <div>
                      <label
                        htmlFor="auth-email"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Email Address <span className="text-[#E42529]">*</span>
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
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

                    {mode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-phone"
                          className="mb-1.5 block text-sm font-semibold text-slate-800"
                        >
                          Phone Number <span className="text-[#E42529]">*</span>
                        </label>
                        <input
                          id="auth-phone"
                          type="tel"
                          inputMode="numeric"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone) {
                              setErrors((prev) => ({ ...prev, phone: undefined }));
                            }
                          }}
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
                    )}

                    <div>
                      <label
                        htmlFor="auth-password"
                        className="mb-1.5 block text-sm font-semibold text-slate-800"
                      >
                        Password <span className="text-[#E42529]">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password) {
                              setErrors((prev) => ({ ...prev, password: undefined }));
                            }
                          }}
                          placeholder="Minimum 6 characters"
                          className={`h-11 w-full rounded-xl border pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                            errors.password
                              ? 'border-[#E42529] bg-red-50/40'
                              : 'border-slate-300 bg-white focus:border-[#0F3CC9]'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F3CC9] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E42529]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.password}</span>
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#E42529] px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#C81E22] cursor-pointer"
                    >
                      {mode === 'login' ? 'Sign In' : 'Create Account'}
                    </button>
                  </>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
