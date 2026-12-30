import { useState } from 'react';
import { BookOpen, HeartHandshake, Lightbulb, Rocket, Users } from 'lucide-react';
import {
  CULTURE_IMAGE_URL,
  CULTURE_PILLARS,
  type CulturePillar,
} from '../data/careersData';

function renderCultureIcon(iconName: CulturePillar['iconName']) {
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

export default function AboutSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="about" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Intro split */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <h2 className="text-balance text-3xl font-extrabold tracking-tight text-[#0A2885] sm:text-4xl">
              About Jio &amp; Our Culture
            </h2>
            <p className="mt-4 max-w-[58ch] text-[15.5px] leading-relaxed text-slate-600 sm:text-base">
              Jio was built to bring high-speed digital connectivity and modern
              online services within reach of every household in India. Behind
              every network tower, mobile app, and support desk are teams that
              value practical engineering, ownership, and continuous learning.
            </p>
            <p className="mt-3 max-w-[58ch] text-[15.5px] leading-relaxed text-slate-600 sm:text-base">
              Whether you are starting as a fresher or bringing years of
              industry experience, you will collaborate with peers across cities
              on projects that simplify everyday life for millions.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[220px] sm:min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F6FA]">
              {!imageError ? (
                <img
                  src={CULTURE_IMAGE_URL}
                  alt="Cross-functional technology and marketing team collaborating in a sunlit office"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full min-h-[220px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#EBF0FC] to-[#F4F6FA] p-8 text-center">
                  <Users className="h-10 w-10 text-[#0F3CC9]" aria-hidden="true" />
                  <p className="mt-3 text-base font-bold text-[#0A2885]">
                    Collaborative Teams Across India
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4 Equal-Height White Cards with Blue Icons */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {CULTURE_PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0F3CC9]/35"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EBF0FC]">
                {renderCultureIcon(pillar.iconName)}
              </div>
              <h3 className="mt-5 text-[17px] font-bold tracking-tight text-[#0A2885]">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {pillar.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
