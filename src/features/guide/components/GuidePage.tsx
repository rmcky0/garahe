import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  CircleAlert,
  Clock3,
  Gauge,
  Search,
  ShieldAlert,
  TriangleAlert,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PARTS_CATALOG } from '../../../shared/data/partsCatalog';
import type { UserVehicle } from '../../../domain/vehicle/models';
import type { ComponentRecord } from '../../../domain/vehicle/types';
import {
  ComponentIcon,
  EmptyState,
  StatusBadge,
} from '../../../shared/components/garage/ui';

export interface GuidesTabProps {
  vehicle: UserVehicle;
  componentRecords: ComponentRecord[];
}

type GuideFilter = 'all' | 'attention' | 'critical';

const glassCardClass =
  'border border-white/80 bg-white/48 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]';

export default function GuidesTab({
  vehicle,
  componentRecords,
}: GuidesTabProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<GuideFilter>('all');
  const [expandedGuideId, setExpandedGuideId] = useState<string | null>(null);

  const guides = useMemo(
    () => PARTS_CATALOG.filter((guide) => guide.vehicleType === vehicle.type),
    [vehicle.type]
  );

  const trackedByGuideId = useMemo(
    () => new Map(componentRecords.map((record) => [record.tracked.guideId, record])),
    [componentRecords]
  );

  const attentionCount = useMemo(
    () =>
      guides.filter((guide) => {
        const status = trackedByGuideId.get(guide.id)?.health?.status;
        return status === 'overdue' || status === 'due_soon';
      }).length,
    [guides, trackedByGuideId]
  );

  const criticalCount = useMemo(
    () =>
      guides.filter((guide) =>
        (guide.commonIssues ?? []).some((issue) => issue.severity === 'stop_riding')
      ).length,
    [guides]
  );

  const filteredGuides = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return guides.filter((guide) => {
      const record = trackedByGuideId.get(guide.id);
      const status = record?.health?.status;
      const issues = guide.commonIssues ?? [];
      const steps = guide.maintenanceSteps ?? [];

      const matchesFilter =
        filter === 'all' ||
        (filter === 'attention' && (status === 'overdue' || status === 'due_soon')) ||
        (filter === 'critical' && issues.some((issue) => issue.severity === 'stop_riding'));

      if (!matchesFilter) return false;
      if (!query) return true;

      return (
        guide.name.toLocaleLowerCase().includes(query) ||
        steps.some((step) => step.toLocaleLowerCase().includes(query)) ||
        issues.some(
          (issue) =>
            issue.symptom.toLocaleLowerCase().includes(query) ||
            issue.likelyCause.toLocaleLowerCase().includes(query) ||
            issue.whatToDo.toLocaleLowerCase().includes(query)
        )
      );
    });
  }, [guides, trackedByGuideId, filter, search]);

  const clearFilters = () => {
    setSearch('');
    setFilter('all');
  };

  return (
    <section className="space-y-4 pb-24 lg:pb-6">
      {/* 1. POCKET MECHANIC HERO BANNER */}
      <div className="garahe-widget-enter relative overflow-hidden rounded-[26px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] p-5 text-white shadow-[0_22px_50px_-26px_rgba(20,48,35,0.8),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-6">
        <div
          className="garahe-hero-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_20%,rgba(168,207,178,0.3),transparent_52%),radial-gradient(circle_at_12%_88%,rgba(216,138,53,0.22),transparent_48%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 backdrop-blur-md">
              <BookOpen className="h-3.5 w-3.5 text-[#D8C393]" aria-hidden="true" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/90">
                Pocket mechanic · Offline handbook
              </span>
            </div>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Care guides for {vehicle.name}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/78 sm:text-sm">
              Practical checks and troubleshooting for{' '}
              {vehicle.type === 'car' ? 'your car' : 'your motorcycle or scooter'}. Always follow
              your owner&apos;s manual when its intervals or specs differ.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="rounded-2xl border border-white/20 bg-white/10 px-3.5 py-2 tabular-nums text-xs font-bold text-white backdrop-blur-md">
              {guides.length} {guides.length === 1 ? 'guide' : 'guides'}
            </span>
            {attentionCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-[#F0B654]/35 bg-[#D88A35]/25 px-3.5 py-2 tabular-nums text-xs font-bold text-[#F9E3B6] backdrop-blur-md">
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                {attentionCount} need attention
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. FROSTED SEARCH & FILTER BAR */}
      {guides.length > 0 && (
        <div
          style={{ animationDelay: '55ms' }}
          className={`${glassCardClass} garahe-widget-enter flex flex-col gap-2.5 rounded-[24px] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5`}
        >
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search guides or symptoms</span>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6C64]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search part, care step, or symptom…"
              aria-label="Search guides or symptoms"
              className="min-h-11 w-full rounded-xl border border-white/85 bg-white/70 pl-10 pr-3 text-xs font-semibold text-[#252C29] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-md outline-none transition placeholder:text-[#7D877F] focus:border-[#244C3A] focus:bg-white focus:ring-2 focus:ring-[#244C3A]/15 sm:text-sm"
            />
          </label>

          <div
            className="flex gap-1.5 overflow-x-auto"
            role="group"
            aria-label="Filter maintenance guides"
          >
            {(
              [
                { id: 'all', label: 'All', count: guides.length },
                { id: 'attention', label: 'Needs attention', count: attentionCount },
                { id: 'critical', label: 'Safety alerts', count: criticalCount },
              ] as const
            ).map((pill) => {
              const active = filter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(pill.id)}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
                    active
                      ? 'border-[#244C3A]/20 bg-[#244C3A] text-white shadow-xs'
                      : 'border-white/80 bg-white/60 text-[#4E5A53] hover:bg-white/85'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 tabular-nums text-[11px] ${
                      active ? 'bg-white/20 text-white' : 'bg-black/5 text-[#5F6C64]'
                    }`}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. GUIDES GRID OR EMPTY STATES */}
      {guides.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No guides available"
          detail="There are no maintenance guides for this vehicle type yet."
        />
      ) : filteredGuides.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching guides"
          detail="Try searching a different part name or symptom, or reset your filter."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#244C3A] px-4 text-xs font-bold text-white transition hover:bg-[#1B3C2D]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset search
            </button>
          }
        />
      ) : (
        <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredGuides.map((guide, index) => {
            const record = trackedByGuideId.get(guide.id);
            const steps = guide.maintenanceSteps ?? [];
            const issues = guide.commonIssues ?? [];
            const hasStopRiding = issues.some((issue) => issue.severity === 'stop_riding');
            const isExpanded = expandedGuideId === guide.id;

            return (
              <article
                key={guide.id}
                style={{ animationDelay: `${Math.min(index * 45, 300)}ms` }}
                className={`${glassCardClass} garahe-widget-enter group flex flex-col justify-between rounded-[24px] p-4 transition-all duration-300 hover:bg-white/68 sm:p-5`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-start gap-3">
                      <ComponentIcon name={guide.name} />
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-extrabold tracking-tight text-[#252C29]">
                          {guide.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#5F6C64]">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Gauge className="h-3.5 w-3.5 text-[#244C3A]" aria-hidden="true" />
                            {guide.defaultIntervalKm.toLocaleString()} km
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock3 className="h-3.5 w-3.5 text-[#805616]" aria-hidden="true" />
                            ~{guide.defaultIntervalMonths} mos
                          </span>
                        </div>
                      </div>
                    </div>

                    {record?.health && <StatusBadge status={record.health.status} />}
                  </div>

                  {/* Quick Meta Pills */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-white/85 bg-white/65 px-2.5 py-0.5 tabular-nums text-[11px] font-bold text-[#303936]">
                      {steps.length} {steps.length === 1 ? 'check step' : 'check steps'}
                    </span>
                    {issues.length > 0 && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 tabular-nums text-[11px] font-bold ${
                          hasStopRiding
                            ? 'border-[#CC4B45]/25 bg-[#CC4B45]/12 text-[#A6342E]'
                            : 'border-white/85 bg-white/65 text-[#4E5A53]'
                        }`}
                      >
                        {hasStopRiding ? (
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <CircleAlert className="h-3 w-3" aria-hidden="true" />
                        )}
                        {issues.length} {issues.length === 1 ? 'symptom' : 'symptoms'}
                      </span>
                    )}
                  </div>

                  {/* Lead Step Preview */}
                  {steps[0] && (
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed font-medium text-[#4E5A53] sm:text-sm">
                      {steps[0]}
                    </p>
                  )}

                  {/* Inline Expandable Quick-Check Panel */}
                  {isExpanded && (
                    <div className="mt-4 space-y-3 border-t border-[#244C3A]/10 pt-3.5">
                      {steps.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                            Quick maintenance steps
                          </p>
                          <ol className="mt-2 space-y-2">
                            {steps.map((step, stepIdx) => (
                              <li
                                key={step}
                                className="flex items-start gap-2.5 rounded-xl border border-white/80 bg-white/65 p-2.5 text-xs leading-relaxed font-medium text-[#303936]"
                              >
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#244C3A] tabular-nums text-[10px] font-extrabold text-white">
                                  {stepIdx + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {issues.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                            Watch out for
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {issues.map((issue) => (
                              <li
                                key={issue.symptom}
                                className="flex items-start gap-2 rounded-xl border border-white/80 bg-white/60 px-2.5 py-2 text-xs text-[#303936]"
                              >
                                {issue.severity === 'stop_riding' ? (
                                  <TriangleAlert
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#CC4B45]"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <CircleAlert
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D99A32]"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="font-semibold">{issue.symptom}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#244C3A]/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setExpandedGuideId(isExpanded ? null : guide.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-white/85 bg-white/65 px-3 text-xs font-bold text-[#303936] transition hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                  >
                    <span>{isExpanded ? 'Hide preview' : 'Quick preview'}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {record?.tracked.id !== undefined && (
                    <Link
                      to={`/maintenance/components/${record.tracked.id}?tab=how-to`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#244C3A] px-3.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#1B3C2D] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                    >
                      Full guide
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}