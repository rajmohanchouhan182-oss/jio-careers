import {
  BarChart3,
  Briefcase,
  Cpu,
  Headphones,
  Megaphone,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import {
  DEPARTMENTS,
  type DepartmentId,
  type DepartmentItem,
} from '../data/careersData';

interface DepartmentsSectionProps {
  selectedDepartment: DepartmentId | 'All';
  jobCounts: Record<DepartmentId, number>;
  onSelectDepartment: (dept: DepartmentId | 'All') => void;
}

function renderDepartmentIcon(
  iconName: DepartmentItem['iconName'],
  isActive: boolean
) {
  const iconClass = isActive ? 'h-5 w-5 text-white' : 'h-5 w-5 text-[#0F3CC9]';
  switch (iconName) {
    case 'cpu':
      return <Cpu className={iconClass} aria-hidden="true" />;
    case 'megaphone':
      return <Megaphone className={iconClass} aria-hidden="true" />;
    case 'bar-chart':
      return <BarChart3 className={iconClass} aria-hidden="true" />;
    case 'trending-up':
      return <TrendingUp className={iconClass} aria-hidden="true" />;
    case 'headphones':
      return <Headphones className={iconClass} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className={iconClass} aria-hidden="true" />;
  }
}

export default function DepartmentsSection({
  selectedDepartment,
  jobCounts,
  onSelectDepartment,
}: DepartmentsSectionProps) {
  return (
    <section
      id="departments"
      className="border-y border-slate-200/80 bg-[#F4F6FA] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-balance text-3xl font-extrabold tracking-tight text-[#0A2885] sm:text-4xl">
              Explore Departments
            </h2>
            <p className="mt-2.5 max-w-[58ch] text-[15.5px] leading-relaxed text-slate-600">
              Select a department below to filter open roles matching your skills
              and career interests.
            </p>
          </div>

          {selectedDepartment !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectDepartment('All')}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#0F3CC9] bg-white px-4 py-2 text-sm font-semibold text-[#0F3CC9] transition-colors hover:bg-[#EBF0FC] sm:self-auto whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Show All</span>
            </button>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((dept) => {
            const isActive = selectedDepartment === dept.id;
            const count = jobCounts[dept.id] ?? 0;

            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onSelectDepartment(isActive ? 'All' : dept.id)}
                aria-pressed={isActive}
                className={`group flex h-full w-full flex-col rounded-2xl border p-6 text-left transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'border-[#0F3CC9] bg-white shadow-md ring-2 ring-[#0F3CC9]/20'
                    : 'border-slate-200/90 bg-white shadow-xs hover:border-[#0F3CC9]/50 hover:shadow-sm'
                }`}
              >
                <div className="flex w-full items-start justify-between gap-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? 'bg-[#0F3CC9]'
                        : 'bg-[#EBF0FC] group-hover:bg-[#dce5fa]'
                    }`}
                  >
                    {renderDepartmentIcon(dept.iconName, isActive)}
                  </div>

                  <span
                    className={`text-xs font-semibold tabular-nums whitespace-nowrap pt-1 ${
                      isActive ? 'text-[#E42529]' : 'text-slate-500'
                    }`}
                  >
                    {count} {count === 1 ? 'role' : 'roles'}
                  </span>
                </div>

                <h3 className="mt-5 text-[17px] font-bold tracking-tight text-[#0A2885] group-hover:text-[#0F3CC9] transition-colors">
                  {dept.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {dept.description}
                </p>

                <div className="mt-auto pt-4 flex items-center justify-between text-xs font-semibold">
                  <span className={isActive ? 'text-[#E42529]' : 'text-[#0F3CC9]'}>
                    {isActive ? 'Filtering active · Click to clear' : 'Filter roles →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
