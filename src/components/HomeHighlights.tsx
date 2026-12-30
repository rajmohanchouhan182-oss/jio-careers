import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  Lightbulb,
  Rocket,
} from 'lucide-react';
import { CULTURE_PILLARS, type CulturePillar } from '../data/careersData';

interface HomeHighlightsProps {
  totalJobs: number;
  activeCitiesCount: number;
  onExploreJobs: () => void;
  onViewAbout: () => void;
}

function renderIcon(iconName: CulturePillar['iconName']) {
  const iconClass = 'h-5 w-5 text-[#0F3CC9]';
  switch (iconName) {
    case 'rocket':
      return <Rocket className={iconClass} aria-hidden="true" />;
    case 'lightbulb':
      return <Lightbulb className={iconClass} aria-hidden="true" />;
    case 'book-open':
      return <BookOpen className={iconClass} aria-hidden="true" />;
    case 'heart-handshake':
      return <HeartHandshake className={iconClass} aria-hidden="true" />;
  }
}

export default function HomeHighlights({
  totalJobs,
  activeCitiesCount,
  onExploreJobs,
  onViewAbout,
}: HomeHighlightsProps) {
  return (
    <>
      {/* Culture & Benefits Quick Highlight */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-balance text-2xl font-extrabold tracking-tight text-[#0A2885] sm:text-3xl">
                Why Build Your Career at Jio
              </h2>
              <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                A workplace designed for practical learning, ownership, and
                meaningful digital impact across India.
              </p>
            </div>
            <button
              type="button"
              onClick={onViewAbout}
              className="inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-[#0F3CC9] hover:text-[#0A2885] hover:underline underline-offset-4 sm:self-auto whitespace-nowrap cursor-pointer"
            >
              <span>About Jio &amp; Culture</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CULTURE_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3CC9]/35"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF0FC]">
                  {renderIcon(pillar.iconName)}
                </div>
                <h3 className="mt-4 text-base font-bold tracking-tight text-[#0A2885]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner to Explore Open Jobs */}
      <section className="border-t border-slate-200/80 bg-[#F4F6FA] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0A2885] px-6 py-8 text-white sm:px-10 sm:py-10 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">
                Ready to explore open positions?
              </h2>
              <p className="mt-2 text-sm text-blue-100 sm:text-[15px] tabular-nums">
                Browse {totalJobs} active demo {totalJobs === 1 ? 'role' : 'roles'} across {activeCitiesCount} Indian {activeCitiesCount === 1 ? 'city' : 'cities'} and apply directly online.
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreJobs}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#E42529] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#C81E22] whitespace-nowrap cursor-pointer"
            >
              <span>Explore Open Jobs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
