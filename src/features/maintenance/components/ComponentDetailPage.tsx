import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CalendarDays,
  CircleAlert,
  CircleCheck,
  Gauge,
  History,
  Plus,
  TriangleAlert,
} from 'lucide-react';
import type { ServiceLog } from '../../../domain/vehicle/models';
import type { ComponentRecord } from '../../../domain/vehicle/types';
import type { DetailTab } from '../types';
import {
  ComponentIcon,
  EmptyState,
  ServiceHistoryList,
  StatusBadge,
} from '../../../shared/components/garage/ui';
import { formatDate, formatKilometers, getStatusCopy } from '../../../domain/vehicle/utils';

export interface ComponentDetailTabProps {
  selectedRecord: ComponentRecord | undefined;
  activeDetailTab: DetailTab;
  selectedComponentLogs: ServiceLog[];
  componentById: Map<number, ComponentRecord>;
  onBack: () => void;
  openServiceDialog: (componentId?: number) => void;
  changeDetailTab: (tab: DetailTab) => void;
}

const SEVERITY_META = {
  stop_riding: {
    label: 'Stop riding',
    iconBg: 'bg-[#CC4B45]/15 text-[#A6342E]',
    badge: 'border-[#CC4B45]/25 bg-[#CC4B45]/12 text-[#A6342E]',
    border: 'border-[#CC4B45]/25',
  },
  service_soon: {
    label: 'Service soon',
    iconBg: 'bg-[#D99A32]/18 text-[#8C5E10]',
    badge: 'border-[#D99A32]/30 bg-[#D99A32]/14 text-[#8C5E10]',
    border: 'border-[#D99A32]/25',
  },
  monitor: {
    label: 'Monitor',
    iconBg: 'bg-[#244C3A]/12 text-[#244C3A]',
    badge: 'border-[#244C3A]/20 bg-[#244C3A]/10 text-[#244C3A]',
    border: 'border-white/80',
  },
} as const;

export default function ComponentDetailTab({
  selectedRecord,
  activeDetailTab,
  selectedComponentLogs,
  componentById,
  onBack,
  openServiceDialog,
  changeDetailTab,
}: ComponentDetailTabProps) {
  const [barReady, setBarReady] = useState(false);

  useEffect(() => {
    setBarReady(false);
    const id = requestAnimationFrame(() => setBarReady(true));
    return () => cancelAnimationFrame(id);
  }, [selectedRecord?.tracked.id, selectedRecord?.health?.progressPercent]);

  const totalComponentSpend = useMemo(
    () => selectedComponentLogs.reduce((sum, log) => sum + (log.cost ?? 0), 0),
    [selectedComponentLogs]
  );

  if (!selectedRecord) return null;
  const { guide, tracked, health } = selectedRecord;

  const progressPercent = health?.progressPercent ?? 0;
  const progressBarColor =
    health?.status === 'overdue'
      ? 'bg-[#E8746E]'
      : health?.status === 'due_soon'
        ? 'bg-[#F0B654]'
        : 'bg-[#6FD199]';

  const detailTabs: Array<{
    id: DetailTab;
    label: string;
    count?: number;
    Icon: typeof History;
  }> = [
    {
      id: 'service-log',
      label: 'Service log',
      count: selectedComponentLogs.length,
      Icon: History,
    },
    {
      id: 'how-to',
      label: 'How to maintain',
      count: guide?.maintenanceSteps.length,
      Icon: BookOpen,
    },
    {
      id: 'issues',
      label: 'Common issues',
      count: guide?.commonIssues.length,
      Icon: CircleAlert,
    },
  ];

  return (
    <section className="space-y-4 pb-24 lg:pb-6">
      {/* Top Back Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/80 bg-white/55 px-3.5 text-xs font-bold text-[#303936] shadow-[0_8px_20px_-14px_rgba(24,48,36,0.2),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition hover:bg-white/80 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
        >
          <ArrowLeft className="h-4 w-4 text-[#244C3A]" aria-hidden="true" />
          Go back
        </button>

        <span className="rounded-full border border-white/80 bg-white/55 px-3 py-1.5 tabular-nums text-xs font-bold text-[#4E5A53] backdrop-blur-xl">
          Every {formatKilometers(tracked.customIntervalKm)}
        </span>
      </div>

      {/* Responsive Split-Screen: Stacked on mobile, Vertical Hero + Right Panel on Desktop */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(330px,370px)_minmax(0,1fr)] lg:items-start lg:gap-5 xl:grid-cols-[minmax(350px,400px)_minmax(0,1fr)]">
        {/* 1. VERTICAL STICKY COMPONENT HERO (Left on Desktop, Top on Mobile) */}
        <aside className="garahe-widget-enter relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] p-5 text-white shadow-[0_24px_56px_-28px_rgba(16,42,30,0.82),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-6 lg:sticky lg:top-6 lg:min-h-[540px]">
          {/* Studio Spotlight */}
          <div
            className="garahe-hero-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(168,207,178,0.3),transparent_52%),radial-gradient(circle_at_15%_88%,rgba(216,138,53,0.22),transparent_48%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-5">
            {/* Identity Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="shrink-0 rounded-2xl border border-white/25 bg-white/15 p-1.5 backdrop-blur-md">
                <ComponentIcon name={guide?.name ?? tracked.guideId} />
              </div>
              {health && <StatusBadge status={health.status} />}
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/65">
                Maintenance item
              </p>
              <h2 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                {guide?.name ?? tracked.guideId}
              </h2>
              <p className="mt-1.5 tabular-nums text-sm font-medium text-white/80">
                {health
                  ? `${formatKilometers(health.nextDueOdo)} target · ${getStatusCopy(selectedRecord)}`
                  : 'Schedule unavailable'}
              </p>
            </div>

            {/* Interval Progress Bar */}
            {health && (
              <div className="space-y-2 rounded-2xl border border-white/15 bg-black/15 p-3.5 backdrop-blur-md">
                <div className="flex items-center justify-between text-xs font-semibold text-white/85">
                  <span>Interval progress</span>
                  <span className="tabular-nums font-extrabold text-[#F2DCAA]">
                    {progressPercent}% used
                  </span>
                </div>
                <div
                  className="h-2.5 w-full overflow-hidden rounded-full bg-white/15 p-0.5"
                  role="progressbar"
                  aria-label={`${guide?.name ?? tracked.guideId} interval progress`}
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${progressBarColor}`}
                    style={{ width: `${barReady ? Math.max(4, progressPercent) : 0}%` }}
                  />
                </div>
              </div>
            )}

            {/* 3 Frosted Glass Metrics (3-col on tablet, 2+1 bento inside vertical hero on desktop) */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
              <div className="rounded-2xl border border-white/18 bg-white/10 px-3.5 py-3 backdrop-blur-md">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/65">
                  <Gauge className="h-3.5 w-3.5 text-[#D8C393]" aria-hidden="true" />
                  Last serviced
                </p>
                <p className="mt-1 tabular-nums text-sm font-extrabold text-white sm:text-base">
                  {formatKilometers(tracked.lastServicedOdometer)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/18 bg-white/10 px-3.5 py-3 backdrop-blur-md">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/65">
                  <CalendarDays className="h-3.5 w-3.5 text-[#D8C393]" aria-hidden="true" />
                  Last date
                </p>
                <p className="mt-1 tabular-nums text-sm font-extrabold text-white sm:text-base">
                  {formatDate(tracked.lastServicedDate)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/18 bg-white/10 px-3.5 py-3 backdrop-blur-md lg:col-span-2">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/65">
                  <CalendarClock className="h-3.5 w-3.5 text-[#D8C393]" aria-hidden="true" />
                  Est. next due
                </p>
                <p className="mt-1 tabular-nums text-sm font-extrabold text-[#F2DCAA] sm:text-base">
                  {health?.estimatedDueDate ?? 'Unavailable'}
                </p>
              </div>
            </div>
          </div>

          {/* Primary CTA Pinned to Bottom of Vertical Hero */}
          <div className="relative z-10 mt-6 pt-2">
            <button
              type="button"
              onClick={() => openServiceDialog(tracked.id)}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white px-5 text-sm font-extrabold text-[#244C3A] shadow-md transition hover:bg-[#F2F6F3] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              Log Service
            </button>
          </div>
        </aside>

        {/* 2. IOS SEGMENTED GLASS TAB BAR + CONTENT PANEL (Right on Desktop) */}
        <div
          style={{ animationDelay: '70ms' }}
          className="garahe-widget-enter min-w-0 rounded-[28px] border border-white/80 bg-white/52 p-4 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] sm:p-6"
        >
          {/* Segmented Control */}
          <div
            className="flex gap-1.5 overflow-x-auto rounded-2xl border border-white/80 bg-[#E8ECE7]/65 p-1.5 backdrop-blur-md"
            role="tablist"
            aria-label="Maintenance details"
          >
            {detailTabs.map((tab) => {
              const Icon = tab.Icon;
              const isSelected = activeDetailTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => changeDetailTab(tab.id)}
                  className={`inline-flex min-h-11 flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-xs font-bold transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] sm:text-sm ${
                    isSelected
                      ? 'border border-white/95 bg-white text-[#244C3A] shadow-[0_6px_16px_-10px_rgba(24,56,42,0.4)]'
                      : 'border border-transparent text-[#55635A] hover:bg-white/55 hover:text-[#252C29]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 tabular-nums text-[11px] ${
                        isSelected
                          ? 'bg-[#244C3A]/10 text-[#244C3A]'
                          : 'bg-black/5 text-[#5F6C64]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel */}
          <div className="pt-5" role="tabpanel">
            {activeDetailTab === 'service-log' ? (
              selectedComponentLogs.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/85 bg-white/60 px-4 py-3 text-xs font-semibold text-[#4E5A53]">
                    <span className="tabular-nums">
                      {selectedComponentLogs.length}{' '}
                      {selectedComponentLogs.length === 1 ? 'record' : 'records'} logged
                    </span>
                    {totalComponentSpend > 0 && (
                      <span className="tabular-nums font-extrabold text-[#244C3A]">
                        Total spend: ₱{totalComponentSpend.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <ServiceHistoryList
                    logs={selectedComponentLogs}
                    componentById={componentById}
                    compact
                  />
                </div>
              ) : (
                <EmptyState
                  icon={History}
                  title="No service records for this item"
                  detail="Log a service to keep this component’s history and costs in one place."
                  action={
                    <button
                      type="button"
                      onClick={() => openServiceDialog(tracked.id)}
                      className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#244C3A] px-4 text-xs font-bold text-white transition hover:bg-[#1B3C2D]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Log service
                    </button>
                  }
                />
              )
            ) : activeDetailTab === 'how-to' ? (
              guide ? (
                <ol className="space-y-3">
                  {guide.maintenanceSteps.map((step, index) => (
                    <li
                      key={step}
                      className="flex items-start gap-3.5 rounded-2xl border border-white/85 bg-white/65 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#244C3A] tabular-nums text-xs font-extrabold text-white shadow-xs">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <p className="pt-0.5 text-sm leading-relaxed font-medium text-[#303936] sm:text-[15px]">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState
                  icon={BookOpen}
                  title="Guide unavailable"
                  detail="There is no matching maintenance guide for this item."
                />
              )
            ) : guide?.commonIssues.length ? (
              <div className="space-y-3">
                {guide.commonIssues.map((issue) => {
                  const severity =
                    SEVERITY_META[issue.severity] ?? SEVERITY_META.monitor;
                  return (
                    <article
                      key={issue.symptom}
                      className={`rounded-2xl border bg-white/65 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md sm:p-5 ${severity.border}`}
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${severity.iconBg}`}
                        >
                          {issue.severity === 'stop_riding' ? (
                            <TriangleAlert className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <CircleAlert className="h-5 w-5" aria-hidden="true" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1 space-y-2.5">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h3 className="text-sm font-extrabold leading-snug text-[#252C29] sm:text-base">
                              {issue.symptom}
                            </h3>
                            <span
                              className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${severity.badge}`}
                            >
                              {severity.label}
                            </span>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <div className="rounded-xl border border-white/80 bg-[#F7F8F5]/80 px-3 py-2.5">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                                Possible cause
                              </p>
                              <p className="mt-1 text-xs leading-relaxed font-medium text-[#303936] sm:text-sm">
                                {issue.likelyCause}
                              </p>
                            </div>

                            <div className="rounded-xl border border-white/80 bg-[#F7F8F5]/80 px-3 py-2.5">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#244C3A]">
                                What to do
                              </p>
                              <p className="mt-1 text-xs leading-relaxed font-semibold text-[#252C29] sm:text-sm">
                                {issue.whatToDo}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={CircleCheck}
                title="No common issues listed"
                detail="There are no troubleshooting notes for this component yet."
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}