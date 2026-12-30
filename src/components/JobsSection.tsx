import {
  Briefcase,
  CheckCircle2,
  Clock,
  MapPin,
  RotateCcw,
  Search,
  SearchX,
} from 'lucide-react';
import {
  CITIES,
  DEPARTMENTS,
  type DepartmentId,
  type JobPosting,
} from '../data/careersData';

interface JobsSectionProps {
  jobs: JobPosting[];
  totalJobs: number;
  searchQuery: string;
  selectedCity: string;
  selectedDepartment: DepartmentId | 'All';
  appliedJobIds: string[];
  onSearchQueryChange: (value: string) => void;
  onCityChange: (city: string) => void;
  onDepartmentChange: (dept: DepartmentId | 'All') => void;
  onApply: (job: JobPosting) => void;
  onResetFilters: () => void;
}

export default function JobsSection({
  jobs,
  totalJobs,
  searchQuery,
  selectedCity,
  selectedDepartment,
  appliedJobIds,
  onSearchQueryChange,
  onCityChange,
  onDepartmentChange,
  onApply,
  onResetFilters,
}: JobsSectionProps) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCity !== 'All' ||
    selectedDepartment !== 'All';

  return (
    <section id="jobs" className="bg-white py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-balance text-3xl font-extrabold tracking-tight text-[#0A2885] sm:text-4xl">
              Open Job Listings
            </h1>
            <p className="mt-2.5 text-[15.5px] text-slate-600">
              Showing{' '}
              <span className="font-bold tabular-nums text-[#0A2885]">
                {jobs.length}
              </span>{' '}
              of{' '}
              <span className="font-semibold tabular-nums text-slate-700">
                {totalJobs}
              </span>{' '}
              positions
              {selectedDepartment !== 'All' && (
                <span>
                  {' '}
                  in <strong className="text-[#0F3CC9]">{selectedDepartment}</strong>
                </span>
              )}
              {selectedCity !== 'All' && (
                <span>
                  {' '}
                  at <strong className="text-[#0F3CC9]">{selectedCity}</strong>
                </span>
              )}
              {searchQuery.trim() !== '' && (
                <span>
                  {' '}
                  matching &ldquo;<strong className="text-[#0A2885]">{searchQuery.trim()}</strong>&rdquo;
                </span>
              )}
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-[#0F3CC9] hover:text-[#0F3CC9] sm:self-auto whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Dedicated Search & Filter Bar */}
        <div className="mt-7 rounded-2xl border border-slate-200/90 bg-[#F4F6FA] p-3 sm:p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
            <div className="relative md:col-span-5">
              <label htmlFor="jobs-page-search" className="sr-only">
                Search jobs
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#0F3CC9]"
                aria-hidden="true"
              />
              <input
                id="jobs-page-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search by title, skill, or keyword..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus:border-[#0F3CC9]"
              />
            </div>

            <div className="relative md:col-span-4">
              <label htmlFor="jobs-page-dept" className="sr-only">
                Filter by department
              </label>
              <Briefcase
                className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#0F3CC9]"
                aria-hidden="true"
              />
              <select
                id="jobs-page-dept"
                value={selectedDepartment}
                onChange={(e) =>
                  onDepartmentChange(e.target.value as DepartmentId | 'All')
                }
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm font-medium text-slate-900 transition-colors focus:border-[#0F3CC9] cursor-pointer"
              >
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.title}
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

            <div className="relative md:col-span-3">
              <label htmlFor="jobs-page-city" className="sr-only">
                Filter by city
              </label>
              <MapPin
                className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#0F3CC9]"
                aria-hidden="true"
              />
              <select
                id="jobs-page-city"
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm font-medium text-slate-900 transition-colors focus:border-[#0F3CC9] cursor-pointer"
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
          </div>
        </div>

        {/* Empty State */}
        {jobs.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-[#F4F6FA] px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#0F3CC9] shadow-xs">
              <SearchX className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-[#0A2885]">
              No jobs found
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              No open roles match your current keyword, city, or department
              selection. Reset filters to view all available positions.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#E42529] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81E22] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          /* Equal-Height Responsive Job Grid (1 col mobile, 2 tablet, 4 desktop) */
          <div className="mt-10 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {jobs.map((job) => {
              const hasApplied = appliedJobIds.includes(job.id);

              return (
                <article
                  key={job.id}
                  className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-150 hover:border-[#0F3CC9]/40 hover:shadow-md"
                >
                  {/* Department pill badge (explicitly requested soft blue) */}
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-block rounded-full bg-[#EBF0FC] px-3 py-1 text-[11.5px] font-semibold text-[#0F3CC9] leading-tight">
                      {job.department}
                    </span>
                  </div>

                  <h3 className="mt-4 text-[18px] font-bold leading-snug tracking-tight text-[#0A2885]">
                    {job.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {job.summary}
                  </p>

                  {/* Meta info + Apply Now button pinned to card bottom */}
                  <div className="mt-auto pt-5">
                    <dl className="space-y-2 border-t border-slate-100 pt-4 text-[13px] text-slate-600">
                      <div className="flex items-center gap-2">
                        <dt className="sr-only">Location</dt>
                        <MapPin
                          className="h-4 w-4 shrink-0 text-[#0F3CC9]"
                          aria-hidden="true"
                        />
                        <dd className="font-medium text-slate-800">{job.location}</dd>
                      </div>

                      <div className="flex items-center gap-2">
                        <dt className="sr-only">Experience</dt>
                        <Clock
                          className="h-4 w-4 shrink-0 text-[#0F3CC9]"
                          aria-hidden="true"
                        />
                        <dd>{job.experience}</dd>
                      </div>

                      <div className="flex items-center gap-2">
                        <dt className="sr-only">Job Type</dt>
                        <Briefcase
                          className="h-4 w-4 shrink-0 text-[#0F3CC9]"
                          aria-hidden="true"
                        />
                        <dd>
                          {job.jobType}{' '}
                          <span className="text-slate-400" aria-hidden="true">
                            ·
                          </span>{' '}
                          <span className="text-slate-500">{job.postedLabel}</span>
                        </dd>
                      </div>
                    </dl>

                    <div className="pt-5">
                      <button
                        type="button"
                        onClick={() => onApply(job)}
                        className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                          hasApplied
                            ? 'border border-[#0F3CC9]/30 bg-[#EBF0FC] text-[#0F3CC9] hover:bg-[#dce5fa]'
                            : 'bg-[#E42529] text-white shadow-xs hover:bg-[#C81E22]'
                        }`}
                      >
                        {hasApplied ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Applied · Re-open</span>
                          </>
                        ) : (
                          <span>Apply Now</span>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
