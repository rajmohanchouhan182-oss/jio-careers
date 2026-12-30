import { useState, type FormEvent } from 'react';
import { ArrowDown, Building2, MapPin, Search } from 'lucide-react';
import { CITIES, HERO_IMAGE_URL } from '../data/careersData';

interface HeroSectionProps {
  heroHeadline: string;
  heroSubheadline: string;
  reelBannerText: string;
  totalJobs: number;
  activeCitiesCount: number;
  searchQuery: string;
  selectedCity: string;
  onSearchQueryChange: (value: string) => void;
  onCityChange: (city: string) => void;
  onSearchSubmit: () => void;
  onBrowseJobs: () => void;
}

export default function HeroSection({
  heroHeadline,
  heroSubheadline,
  reelBannerText,
  totalJobs,
  activeCitiesCount,
  searchQuery,
  selectedCity,
  onSearchQueryChange,
  onCityChange,
  onSearchSubmit,
  onBrowseJobs,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#F4F6FA] border-b border-slate-200/80"
    >
      {/* Subtle architectural background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(15, 60, 201, 0.14) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {/* Top split: Headline + Campus Photograph */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            {reelBannerText && (
              <p className="mb-3 text-sm font-bold tracking-tight text-[#0F3CC9]">
                {reelBannerText}
              </p>
            )}
            <h1 className="max-w-xl text-balance text-[clamp(2.15rem,4.2vw,3.55rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#0A2885]">
              {heroHeadline.endsWith(' Jio') ? (
                <>
                  {heroHeadline.slice(0, -4)}{' '}
                  <span className="text-[#0F3CC9]">Jio</span>
                </>
              ) : (
                heroHeadline
              )}
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-slate-600 sm:text-[17px]">
              {heroSubheadline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBrowseJobs}
                className="inline-flex items-center gap-2 rounded-lg border border-[#0F3CC9]/25 bg-white px-5 py-3 text-sm font-semibold text-[#0F3CC9] shadow-xs transition-colors duration-150 hover:border-[#0F3CC9] hover:bg-[#EBF0FC] whitespace-nowrap cursor-pointer"
              >
                <span>Browse Open Jobs</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="text-xs font-medium text-slate-500 sm:text-[13px] tabular-nums">
                {totalJobs} open demo {totalJobs === 1 ? 'role' : 'roles'}{' '}
                <span aria-hidden="true">·</span> {activeCitiesCount} Indian{' '}
                {activeCitiesCount === 1 ? 'city' : 'cities'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[240px] sm:min-h-[300px] lg:min-h-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_URL}
                  alt="Modern Jio-inspired digital technology campus atrium with engineers collaborating"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full min-h-[240px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F3CC9] to-[#0A2885] p-8 text-center text-white">
                  <Building2 className="h-12 w-12 text-white/85" aria-hidden="true" />
                  <p className="mt-3 text-lg font-bold tracking-tight">
                    Digital Innovation Campus
                  </p>
                  <p className="mt-1 text-sm text-blue-100">
                    Building connected platforms across India
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width Real-Time Search Bar */}
        <form
          onSubmit={handleSubmit}
          role="search"
          aria-label="Search open jobs"
          className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-md shadow-[#0A2885]/[0.06] sm:mt-10 sm:p-4"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
            <div className="relative md:col-span-6">
              <label htmlFor="hero-job-search" className="sr-only">
                Job title or keyword
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#0F3CC9]"
                aria-hidden="true"
              />
              <input
                id="hero-job-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Job title, department, or keyword (e.g., Analyst, React)..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-[#F4F6FA]/70 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus:border-[#0F3CC9] focus:bg-white"
              />
            </div>

            <div className="relative md:col-span-4">
              <label htmlFor="hero-city-select" className="sr-only">
                Select city
              </label>
              <MapPin
                className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#0F3CC9]"
                aria-hidden="true"
              />
              <select
                id="hero-city-select"
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value)}
                className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-[#F4F6FA]/70 pl-10 pr-9 text-sm font-medium text-slate-900 transition-colors focus:border-[#0F3CC9] focus:bg-white cursor-pointer"
              >
                <option value="All">All Cities</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs"
              >
                ▾
              </span>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#E42529] px-5 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-[#C81E22] whitespace-nowrap cursor-pointer"
              >
                Search Jobs
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
