import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BatteryCharging,
  CheckCircle2,
  ChevronRight,
  CircleCheck,
  Clock3,
  Cog,
  Disc,
  Droplets,
  Flame,
  Gauge,
  Plus,
  SlidersHorizontal,
  Wind,
  Wrench,
} from 'lucide-react';
import type { UserVehicle } from '../../../domain/vehicle/models';
import type { ComponentRecord, MaintenanceFilter } from '../../../domain/vehicle/types';
import type { MaintenanceSort } from '../types';
import { EmptyState } from '../../../shared/components/garage/ui';

export interface MaintenanceTabProps {
  vehicle: UserVehicle;
  isLoading: boolean;
  componentRecords: ComponentRecord[];
  counts: { good: number; due_soon: number; overdue: number };
  maintenanceFilter: MaintenanceFilter;
  setMaintenanceFilter: (filter: MaintenanceFilter) => void;
  maintenanceSort: MaintenanceSort;
  setMaintenanceSort: (sort: MaintenanceSort) => void;
  maintenanceRecords: ComponentRecord[];
  openServiceDialog: (componentId?: number) => void;
  openComponent: (record: ComponentRecord) => void;
}

type StatusKey = 'good' | 'due_soon' | 'overdue';

const STATUS_META: Record<
  StatusKey,
  {
    label: string;
    color: string;
    pillBg: string;
    pillText: string;
    barClass: string;
    spotlightSurface: string;
    Icon: typeof CheckCircle2;
  }
> = {
  good: {
    label: 'Good',
    color: '#268451',
    pillBg: 'bg-[#268451]/12 border-[#268451]/20',
    pillText: 'text-[#1D6A40]',
    barClass: 'bg-[#268451]',
    spotlightSurface: 'border-white/85 bg-[#E6EFE8]/60 hover:bg-[#E6EFE8]/78',
    Icon: CheckCircle2,
  },
  due_soon: {
    label: 'Due soon',
    color: '#D99A32',
    pillBg: 'bg-[#D99A32]/16 border-[#D99A32]/25',
    pillText: 'text-[#8C5E10]',
    barClass: 'bg-[#D99A32]',
    spotlightSurface: 'border-[#E8D5B5]/85 bg-[#FBF4E6]/65 hover:bg-[#FBF4E6]/82',
    Icon: Clock3,
  },
  overdue: {
    label: 'Overdue',
    color: '#CC4B45',
    pillBg: 'bg-[#CC4B45]/14 border-[#CC4B45]/25',
    pillText: 'text-[#A6342E]',
    barClass: 'bg-[#CC4B45]',
    spotlightSurface: 'border-[#CC4B45]/30 bg-[#FCEBE8]/65 hover:bg-[#FCEBE8]/82',
    Icon: AlertTriangle,
  },
};

function getPartIcon(record: ComponentRecord) {
  const key = `${record.tracked.guideId} ${record.guide?.name ?? ''}`.toLowerCase();
  if (key.includes('oil') || key.includes('coolant') || key.includes('fluid')) return Droplets;
  if (key.includes('brake') || key.includes('tire') || key.includes('wheel')) return Disc;
  if (key.includes('battery')) return BatteryCharging;
  if (key.includes('filter') || key.includes('wiper')) return Wind;
  if (key.includes('spark')) return Flame;
  if (key.includes('cvt') || key.includes('belt') || key.includes('gear') || key.includes('chain')) return Cog;
  return Wrench;
}

function getRemainingLabel(record: ComponentRecord): string {
  const health = record.health;
  if (!health) return 'Interval not set';
  if (health.remainingKm < 0) {
    return `${Math.abs(health.remainingKm).toLocaleString()} km overdue`;
  }
  if (health.remainingKm === 0) {
    return 'Due now';
  }
  return `${health.remainingKm.toLocaleString()} km remaining`;
}

function getDueEstimateLabel(record: ComponentRecord, weeklyDistanceKm: number): string {
  const health = record.health;
  if (!health) return '—';
  if (weeklyDistanceKm <= 0) return 'Set weekly km';
  if (health.estimatedDaysLeft <= 0) return 'Service recommended';
  const weeks = Math.max(1, Math.ceil(health.estimatedDaysLeft / 7));
  return `~${weeks} ${weeks === 1 ? 'wk' : 'wks'} · ${health.estimatedDueDate}`;
}

export default function MaintenanceTab({
  vehicle,
  isLoading,
  componentRecords,
  counts,
  maintenanceFilter,
  setMaintenanceFilter,
  maintenanceSort,
  setMaintenanceSort,
  maintenanceRecords,
  openServiceDialog,
  openComponent,
}: MaintenanceTabProps) {
  const [barsReady, setBarsReady] = useState(false);

  useEffect(() => {
    setBarsReady(false);
    const id = requestAnimationFrame(() => setBarsReady(true));
    return () => cancelAnimationFrame(id);
  }, [vehicle.id, maintenanceFilter, maintenanceSort, componentRecords.length]);

  const totalCount = componentRecords.length;
  const goodPercent = totalCount > 0 ? Math.round((counts.good / totalCount) * 100) : 0;

  // Radial ring math
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - ((barsReady ? goodPercent : 0) / 100) * ringCircumference;

  const ringStrokeColor =
    counts.overdue > 0 ? '#E8746E' : counts.due_soon > 0 ? '#F0B654' : '#6FD199';

  const spotlightRecord = maintenanceRecords[0];
  const secondaryRecords = maintenanceRecords.slice(1, 3);
  const remainingRecords = maintenanceRecords.slice(3);

  const renderCompactCard = (record: ComponentRecord, index: number) => {
    const status = (record.health?.status ?? 'good') as StatusKey;
    const meta = STATUS_META[status];
    const StatusIcon = meta.Icon;
    const PartIcon = getPartIcon(record);
    const pct = record.health?.progressPercent ?? 0;

    return (
      <div
        key={record.tracked.id ?? record.tracked.guideId}
        style={{ animationDelay: `${Math.min(index * 45, 320)}ms` }}
        onClick={() => openComponent(record)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openComponent(record);
          }
        }}
        role="button"
        tabIndex={0}
        className="garahe-widget-enter group relative flex cursor-pointer flex-col justify-between gap-3 overflow-hidden rounded-[22px] border border-white/80 bg-white/52 p-4 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_12px_30px_-16px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-white/75 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
      >
        {/* Top Row: Icon + Title + Status Pill */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/85 bg-[#244C3A]/8 text-[#244C3A] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors group-hover:bg-[#244C3A] group-hover:text-white">
              <PartIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-extrabold tracking-tight text-[#252C29] sm:text-base">
                {record.guide?.name ?? 'Tracked Component'}
              </h3>
              <p className="truncate tabular-nums text-xs font-medium text-[#5F6C64]">
                Every {record.tracked.customIntervalKm.toLocaleString()} km
              </p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${meta.pillBg} ${meta.pillText}`}
          >
            <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {meta.label}
          </span>
        </div>

        {/* Middle Row: Remaining km + Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate tabular-nums text-sm font-extrabold text-[#252C29]">
              {getRemainingLabel(record)}
            </p>
            <span className="shrink-0 tabular-nums text-xs font-bold text-[#5F6C64]">
              {pct}%
            </span>
          </div>

          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[#244C3A]/10"
            role="progressbar"
            aria-label={`${record.guide?.name ?? 'Component'} interval progress`}
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${meta.barClass}`}
              style={{ width: `${barsReady ? Math.max(4, pct) : 0}%` }}
            />
          </div>
        </div>

        {/* Bottom Row: Target Odo + Quick Log Action */}
        <div className="flex items-center justify-between gap-2 border-t border-[#244C3A]/8 pt-2.5">
          <div className="min-w-0">
            <p className="truncate tabular-nums text-xs font-semibold text-[#4E5A53]">
              {record.health
                ? `Target ${record.health.nextDueOdo.toLocaleString()} km`
                : 'No target yet'}
            </p>
            <p className="truncate text-[11px] font-medium text-[#747D77]">
              {getDueEstimateLabel(record, vehicle.weeklyDistanceKm)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openServiceDialog(record.tracked.id);
              }}
              aria-label={`Log service for ${record.guide?.name ?? 'component'}`}
              className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-white/85 bg-white/75 px-3 text-xs font-bold text-[#244C3A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] transition hover:bg-[#244C3A] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Log
            </button>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5F6C64] transition group-hover:translate-x-0.5 group-hover:text-[#244C3A]"
              aria-hidden="true"
            >
              <ChevronRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-24 lg:pb-6">
      {/* 1. FROSTED GARAGE GREEN OVERVIEW BANNER */}
      <section className="garahe-widget-enter relative overflow-hidden rounded-[26px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] p-4 text-white shadow-[0_20px_48px_-24px_rgba(20,48,35,0.78),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-5">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#D8C393]/18 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Left: Health Ring + Vehicle Telemetry */}
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div
              className="relative flex h-16 w-16 shrink-0 items-center justify-center sm:h-[72px] sm:w-[72px]"
              role="progressbar"
              aria-label="Overall maintenance health"
              aria-valuenow={goodPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <svg className="h-full w-full -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke={ringStrokeColor}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </svg>
              <span className="absolute tabular-nums text-sm font-extrabold text-white sm:text-base">
                {goodPercent}%
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[11px] font-bold text-white/95 backdrop-blur-md">
                  <Gauge className="h-3.5 w-3.5 text-[#D8C393]" aria-hidden="true" />
                  <span className="tabular-nums">
                    {vehicle.currentOdometer.toLocaleString()} km
                  </span>
                </span>
                <span className="text-xs font-medium text-white/70">
                  {vehicle.weeklyDistanceKm > 0
                    ? `${vehicle.weeklyDistanceKm.toLocaleString()} km/wk`
                    : 'Weekly pace not set'}
                </span>
              </div>

              <h2 className="mt-1.5 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                {counts.overdue > 0
                  ? `${counts.overdue} ${counts.overdue === 1 ? 'part needs' : 'parts need'} attention`
                  : counts.due_soon > 0
                    ? `${counts.due_soon} ${counts.due_soon === 1 ? 'service' : 'services'} coming up`
                    : 'All systems on track'}
              </h2>
              <p className="mt-0.5 text-xs text-white/75">
                Tap any component for its care steps, symptoms, and service log.
              </p>
            </div>
          </div>

          {/* Right: Primary Log Service CTA */}
          <button
            type="button"
            onClick={() => openServiceDialog()}
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white px-5 text-sm font-extrabold text-[#244C3A] shadow-md transition hover:bg-[#F2F6F3] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            Log Service
          </button>
        </div>

        {/* Segmented Health Breakdown Bar */}
        {totalCount > 0 && (
          <div className="relative z-10 mt-4 space-y-2 border-t border-white/15 pt-3">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/15 p-0.5">
              {counts.good > 0 && (
                <div
                  className="h-full rounded-l-full bg-[#6FD199] transition-[width] duration-700"
                  style={{ width: `${(counts.good / totalCount) * 100}%` }}
                />
              )}
              {counts.due_soon > 0 && (
                <div
                  className="h-full bg-[#F0B654] transition-[width] duration-700"
                  style={{ width: `${(counts.due_soon / totalCount) * 100}%` }}
                />
              )}
              {counts.overdue > 0 && (
                <div
                  className="h-full rounded-r-full bg-[#E8746E] transition-[width] duration-700"
                  style={{ width: `${(counts.overdue / totalCount) * 100}%` }}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold tabular-nums text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#6FD199]" />
                Good: {counts.good}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#F0B654]" />
                Due soon: {counts.due_soon}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E8746E]" />
                Overdue: {counts.overdue}
              </span>
            </div>
          </div>
        )}
      </section>

      {isLoading ? (
        <div
          className="rounded-[24px] border border-white/80 bg-white/50 py-14 text-center text-sm font-medium text-[#5F6C64] backdrop-blur-2xl"
          role="status"
        >
          Loading your maintenance schedule…
        </div>
      ) : componentRecords.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No maintenance items found"
          detail="This vehicle does not have any tracked components yet."
        />
      ) : (
        <>
          {/* 2. GLASS FILTER PILLS & SORT TOOLBAR */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div
              className="flex gap-1.5 overflow-x-auto rounded-2xl border border-white/80 bg-white/45 p-1.5 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_10px_24px_-16px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]"
              role="group"
              aria-label="Filter maintenance components"
            >
              {(
                [
                  { id: 'all', label: 'All', count: totalCount, dot: '#244C3A' },
                  { id: 'overdue', label: 'Overdue', count: counts.overdue, dot: '#CC4B45' },
                  { id: 'due_soon', label: 'Due soon', count: counts.due_soon, dot: '#D99A32' },
                  { id: 'good', label: 'Good', count: counts.good, dot: '#268451' },
                ] as const
              ).map((tab) => {
                const active = maintenanceFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMaintenanceFilter(tab.id)}
                    className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
                      active
                        ? 'border border-white/95 bg-white text-[#244C3A] shadow-[0_6px_16px_-10px_rgba(24,56,42,0.4)]'
                        : 'border border-transparent text-[#55635A] hover:bg-white/55 hover:text-[#252C29]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: tab.dot }}
                      aria-hidden="true"
                    />
                    <span>{tab.label}</span>
                    <span
                      className={`ml-0.5 rounded-full px-1.5 py-0.5 tabular-nums text-[11px] ${
                        active ? 'bg-[#244C3A]/10 text-[#244C3A]' : 'bg-black/5 text-[#5F6C64]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="flex min-h-12 items-center justify-between gap-2.5 rounded-2xl border border-white/80 bg-white/50 px-3.5 text-xs font-bold text-[#55635A] backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_10px_24px_-16px_rgba(24,48,36,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] sm:justify-start">
              <span className="flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#244C3A]" aria-hidden="true" />
                Sort
              </span>
              <select
                value={maintenanceSort}
                onChange={(event) => setMaintenanceSort(event.target.value as MaintenanceSort)}
                className="min-h-10 bg-transparent text-xs font-extrabold text-[#252C29] outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
              >
                <option value="urgent">Most urgent</option>
                <option value="distance">Nearest distance</option>
                <option value="date">Nearest due date</option>
                <option value="name">Component name</option>
              </select>
            </label>
          </div>

          {/* 3. FILTERED LIST / EMPTY STATE */}
          {maintenanceRecords.length === 0 ? (
            <EmptyState
              icon={CircleCheck}
              title={`No ${maintenanceFilter === 'due_soon' ? 'due soon' : maintenanceFilter} components`}
              detail="Try another status filter to see the rest of this vehicle’s maintenance schedule."
              action={
                <button
                  type="button"
                  onClick={() => setMaintenanceFilter('all')}
                  className="mt-3 min-h-11 rounded-full bg-[#244C3A] px-5 text-xs font-bold text-white transition hover:bg-[#1B3C2D]"
                >
                  Show all components
                </button>
              }
            />
          ) : (
            <>
              {/* ASYMMETRICAL BENTO GRID: Priority Spotlight + Secondary Cards */}
              <div className="grid gap-3 lg:grid-cols-12">
                {spotlightRecord && (() => {
                  const status = (spotlightRecord.health?.status ?? 'good') as StatusKey;
                  const meta = STATUS_META[status];
                  const StatusIcon = meta.Icon;
                  const PartIcon = getPartIcon(spotlightRecord);
                  const pct = spotlightRecord.health?.progressPercent ?? 0;

                  return (
                    <div
                      onClick={() => openComponent(spotlightRecord)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openComponent(spotlightRecord);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={`garahe-widget-enter group relative flex cursor-pointer flex-col justify-between gap-4 overflow-hidden rounded-[26px] border p-5 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_16px_38px_-18px_rgba(24,48,36,0.18),inset_0_1px_1px_rgba(255,255,255,0.95)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] lg:col-span-7 ${meta.spotlightSurface}`}
                    >
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/90 bg-white/75 text-[#244C3A] shadow-xs">
                            <PartIcon className="h-6 w-6" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#55635A]">
                              Up Next · Priority
                            </p>
                            <h3 className="truncate text-xl font-extrabold tracking-tight text-[#252C29] sm:text-2xl">
                              {spotlightRecord.guide?.name ?? 'Tracked Component'}
                            </h3>
                          </div>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${meta.pillBg} ${meta.pillText}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          {meta.label}
                        </span>
                      </div>

                      {/* Oversized Remaining Metric + Progress */}
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="tabular-nums text-2xl font-black tracking-tight text-[#252C29] sm:text-3xl">
                            {getRemainingLabel(spotlightRecord)}
                          </p>
                          <span className="tabular-nums text-sm font-extrabold text-[#303936]">
                            {pct}% used
                          </span>
                        </div>

                        <div
                          className="h-2.5 w-full overflow-hidden rounded-full border border-white/80 bg-white/70 p-0.5"
                          role="progressbar"
                          aria-label={`${spotlightRecord.guide?.name ?? 'Component'} interval progress`}
                          aria-valuenow={pct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${meta.barClass}`}
                            style={{ width: `${barsReady ? Math.max(4, pct) : 0}%` }}
                          />
                        </div>
                      </div>

                      {/* 3-Stat Sub-Grid */}
                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-2xl border border-white/85 bg-white/55 px-3 py-2 backdrop-blur-md">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                            Target Odo
                          </p>
                          <p className="mt-0.5 truncate tabular-nums text-xs font-extrabold text-[#252C29] sm:text-sm">
                            {spotlightRecord.health
                              ? `${spotlightRecord.health.nextDueOdo.toLocaleString()} km`
                              : '—'}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-white/85 bg-white/55 px-3 py-2 backdrop-blur-md">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                            Est. Due
                          </p>
                          <p className="mt-0.5 truncate text-xs font-extrabold text-[#252C29] sm:text-sm">
                            {getDueEstimateLabel(spotlightRecord, vehicle.weeklyDistanceKm)}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-white/85 bg-white/55 px-3 py-2 backdrop-blur-md">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                            Last Serviced
                          </p>
                          <p className="mt-0.5 truncate tabular-nums text-xs font-extrabold text-[#252C29] sm:text-sm">
                            {spotlightRecord.tracked.lastServicedOdometer.toLocaleString()} km
                          </p>
                        </div>
                      </div>

                      {/* Spotlight Footer Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-3">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#244C3A]">
                          Open care guide &amp; history
                          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openServiceDialog(spotlightRecord.tracked.id);
                          }}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#244C3A] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#1B3C2D] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          Log Service
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Paired Secondary Cards beside Spotlight on Desktop */}
                {secondaryRecords.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                    {secondaryRecords.map((record, i) => renderCompactCard(record, i + 1))}
                  </div>
                )}

                {/* Remaining Components in 3-Column Bento Grid */}
                {remainingRecords.map((record, i) => (
                  <div
                    key={record.tracked.id ?? record.tracked.guideId}
                    className="lg:col-span-4"
                  >
                    {renderCompactCard(record, i + 3)}
                  </div>
                ))}
              </div>

              <p className="text-right text-xs font-medium tabular-nums text-[#5F6C64]">
                Showing {maintenanceRecords.length} of {componentRecords.length} tracked components
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}