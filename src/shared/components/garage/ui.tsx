import { type ReactNode, useEffect, useRef } from 'react';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Clock3,
  Droplets,
  Gauge,
  TriangleAlert,
  Wrench,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { HealthStatus, ServiceLog } from '../../../domain/vehicle/models';
import { getLtoSchedule } from '../../../domain/vehicle/calculations';
import type { ComponentRecord, MaintenanceFilter } from '../../../domain/vehicle/types';
import { formatDate, formatKilometers, getStatusCopy } from '../../../domain/vehicle/utils';

const glassPanelClass =
  'border border-white/80 bg-white/48 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]';

export function StatusBadge({ status }: { status: HealthStatus }) {
  const presentation = {
    good: {
      label: 'Good',
      className: 'border-[#268451]/20 bg-[#268451]/12 text-[#1D6A40]',
      Icon: CircleCheck,
    },
    due_soon: {
      label: 'Due soon',
      className: 'border-[#D99A32]/25 bg-[#D99A32]/16 text-[#885716]',
      Icon: Clock3,
    },
    overdue: {
      label: 'Overdue',
      className: 'border-[#CC4B45]/25 bg-[#CC4B45]/14 text-[#A53F39]',
      Icon: TriangleAlert,
    },
  }[status];
  const Icon = presentation.Icon;

  return (
    <span
      className={`inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold backdrop-blur-md ${presentation.className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {presentation.label}
    </span>
  );
}

export function ComponentIcon({ name }: { name: string }) {
  const Icon = /oil|coolant|fluid/i.test(name)
    ? Droplets
    : /tire|brake|belt|roller/i.test(name)
      ? Activity
      : /battery/i.test(name)
        ? Gauge
        : Wrench;

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/85 bg-white/65 text-[#244C3A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

export function AppDialog({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusable = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.offsetParent !== null);
    const firstInput = dialog.querySelector<HTMLElement>(
      'form input:not([disabled]), form select:not([disabled]), form textarea:not([disabled])'
    );
    (firstInput ?? getFocusable()[0])?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog.addEventListener('keydown', handleKeyDown);
    return () => {
      dialog.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#122019]/45 p-0 backdrop-blur-md sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="garage-dialog-title"
        aria-describedby={description ? 'garage-dialog-description' : undefined}
        ref={dialogRef}
        tabIndex={-1}
        className="garahe-widget-enter max-h-[92vh] w-full overflow-y-auto rounded-t-[30px] border border-white/85 bg-[#F7F8F5]/82 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_28px_70px_-24px_rgba(16,38,28,0.5),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-[180%] sm:max-w-lg sm:rounded-[30px] sm:p-7"
      >
        {/* Mobile iOS Sheet Grab Handle */}
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#244C3A]/20 sm:hidden" aria-hidden="true" />

        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="garage-dialog-title"
              className="text-xl font-extrabold tracking-tight text-[#252C29]"
            >
              {title}
            </h2>
            {description && (
              <p
                id="garage-dialog-description"
                className="mt-1.5 text-sm leading-6 text-[#5F6C64]"
              >
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/60 text-[#4E5A53] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  min,
  max,
  step,
  inputMode,
  placeholder,
  required = true,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  min?: number;
  max?: number;
  step?: number;
  inputMode?: 'numeric' | 'decimal' | 'text';
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold text-[#3D4942]">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        min={min}
        max={max}
        step={step}
        inputMode={inputMode}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        className="garahe-input min-h-12 w-full rounded-2xl border border-white/85 bg-white/75 px-4 text-sm font-medium text-[#252C29] shadow-[inset_0_1px_2px_rgba(24,48,36,0.04)] backdrop-blur-md outline-none transition placeholder:text-[#8E9891] focus:border-[#244C3A] focus:bg-white focus:ring-2 focus:ring-[#244C3A]/15"
      />
    </label>
  );
}

export function DialogError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-2xl border border-[#CC4B45]/25 bg-[#FCE5E2]/80 px-4 py-3 text-sm font-medium text-[#963D37] backdrop-blur-md"
    >
      {message}
    </p>
  );
}

export function SubmitButton({
  children,
  disabled = false,
}: {
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="garahe-primary-button inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#244C3A] px-5 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgba(24,56,42,0.7)] transition hover:bg-[#1B3C2D] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function ComponentCard({
  record,
  onOpen,
}: {
  record: ComponentRecord;
  onOpen: () => void;
}) {
  const name = record.guide?.name ?? record.tracked.guideId;
  const health = record.health;

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`${glassPanelClass} group w-full rounded-[24px] p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/70 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] sm:p-5`}
      aria-label={`Open ${name} maintenance details`}
    >
      <div className="flex items-start gap-3">
        <ComponentIcon name={name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#252C29] sm:text-base">{name}</h3>
              <p className="mt-0.5 text-xs font-medium text-[#5F6C64]">
                {health ? getStatusCopy(record) : 'Maintenance schedule unavailable'}
              </p>
            </div>
            {health && <StatusBadge status={health.status} />}
          </div>
          {health && (
            <div className="mt-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#5F6C64]">
                <span>Service interval</span>
                <span className="tabular-nums font-bold text-[#252C29]">
                  {health.progressPercent}%
                </span>
              </div>
              <div
                className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#244C3A]/10"
                role="progressbar"
                aria-label={`${name} service interval`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={health.progressPercent}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ${
                    health.status === 'overdue'
                      ? 'bg-[#CC4B45]'
                      : health.status === 'due_soon'
                        ? 'bg-[#D99A32]'
                        : 'bg-[#268451]'
                  }`}
                  style={{ width: `${health.progressPercent}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 text-[11px] font-medium text-[#5F6C64]">
                <span>
                  Last {formatKilometers(record.tracked.lastServicedOdometer)}
                  {record.tracked.lastServicedDate
                    ? ` · ${formatDate(record.tracked.lastServicedDate)}`
                    : ''}
                </span>
                <span className="tabular-nums font-semibold text-[#303936]">
                  Next {formatKilometers(health.nextDueOdo)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#747D77]">
                {record.estimatedDateAvailable
                  ? `Estimated due ${health.estimatedDueDate}`
                  : 'Estimated date unavailable'}
              </p>
            </div>
          )}
        </div>
        <ChevronRight
          className="mt-1 h-4 w-4 shrink-0 text-[#747D77] transition group-hover:translate-x-0.5 group-hover:text-[#244C3A]"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

export function FeaturedMaintenanceCard({
  record,
  onOpen,
}: {
  record: ComponentRecord;
  onOpen: () => void;
}) {
  const name = record.guide?.name ?? record.tracked.guideId;
  const health = record.health;
  const isOnTrack = health?.status === 'good';
  const panelClass = !health
    ? 'border-white/80 bg-white/50 text-[#252C29]'
    : health.status === 'overdue'
      ? 'border-[#CC4B45]/30 bg-[#FCEBE8]/65 text-[#252C29]'
      : health.status === 'due_soon'
        ? 'border-[#D99A32]/35 bg-[#FBF4E6]/68 text-[#252C29]'
        : 'border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] text-white';
  const detailTextClass = isOnTrack ? 'text-white/70' : 'text-[#5F6C64]';

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${name} maintenance details`}
      className={`group h-full w-full rounded-[26px] border p-5 text-left backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_16px_38px_-18px_rgba(24,48,36,0.22),inset_0_1px_1px_rgba(255,255,255,0.4)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] sm:p-6 ${panelClass}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <ComponentIcon name={name} />
          <div>
            <p
              className={`text-[11px] font-bold uppercase tracking-[0.12em] ${
                isOnTrack ? 'text-white/65' : 'text-[#5F6C64]'
              }`}
            >
              Maintenance focus
            </p>
            <h3 className="mt-1 text-xl font-extrabold tracking-tight">{name}</h3>
          </div>
        </div>
        {health && <StatusBadge status={health.status} />}
      </div>

      {health ? (
        <>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={`text-xs font-bold uppercase tracking-wide ${detailTextClass}`}>
                {health.status === 'overdue' ? 'Past service interval' : 'Distance to service'}
              </p>
              <p className="mt-1 tabular-nums text-4xl font-extrabold tracking-tight">
                {Math.abs(health.remainingKm).toLocaleString()}
                <span className={`ml-2 text-sm font-semibold ${detailTextClass}`}>
                  km {health.status === 'overdue' ? 'overdue' : 'left'}
                </span>
              </p>
            </div>
            <div className={`text-right text-xs ${detailTextClass}`}>
              <p>Next service at</p>
              <p
                className={`mt-1 tabular-nums text-base font-extrabold ${
                  isOnTrack ? 'text-white' : 'text-[#252C29]'
                }`}
              >
                {formatKilometers(health.nextDueOdo)}
              </p>
            </div>
          </div>
          <div
            className={`mt-4 h-2.5 overflow-hidden rounded-full ${
              isOnTrack ? 'bg-white/20' : 'bg-[#303936]/10'
            }`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none ${
                health.status === 'overdue'
                  ? 'bg-[#CC4B45]'
                  : health.status === 'due_soon'
                    ? 'bg-[#D99A32]'
                    : 'bg-[#6FD199]'
              }`}
              style={{ width: `${health.progressPercent}%` }}
            />
          </div>
          <div
            className={`mt-4 grid grid-cols-2 gap-3 border-t pt-4 text-xs sm:grid-cols-3 ${
              isOnTrack ? 'border-white/15' : 'border-[#303936]/10'
            }`}
          >
            <div>
              <p className={detailTextClass}>Last serviced</p>
              <p className={`mt-0.5 font-bold ${isOnTrack ? 'text-white' : 'text-[#252C29]'}`}>
                {formatKilometers(record.tracked.lastServicedOdometer)}
              </p>
              <p className={`text-[11px] ${detailTextClass}`}>
                {record.tracked.lastServicedDate
                  ? formatDate(record.tracked.lastServicedDate)
                  : 'Date not recorded'}
              </p>
            </div>
            <div>
              <p className={detailTextClass}>Interval</p>
              <p className={`mt-0.5 font-bold ${isOnTrack ? 'text-white' : 'text-[#252C29]'}`}>
                {formatKilometers(health.nextDueOdo - record.tracked.lastServicedOdometer)}
              </p>
              <p className={`text-[11px] ${detailTextClass}`}>{health.progressPercent}% complete</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className={detailTextClass}>Estimated due</p>
              <p className={`mt-0.5 font-bold ${isOnTrack ? 'text-white' : 'text-[#252C29]'}`}>
                {record.estimatedDateAvailable ? health.estimatedDueDate : 'Unavailable'}
              </p>
            </div>
          </div>
        </>
      ) : (
        <p className={`mt-6 text-sm ${detailTextClass}`}>
          This maintenance item is missing interval information. Open its details to review the available guide.
        </p>
      )}
      <span
        className={`mt-4 inline-flex items-center gap-1 text-xs font-bold ${
          isOnTrack ? 'text-[#F1D19A]' : 'text-[#244C3A]'
        }`}
      >
        Open component details{' '}
        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </button>
  );
}

export function ServiceLogItem({
  log,
  componentName,
}: {
  log: ServiceLog;
  componentName: string;
}) {
  return (
    <article className="relative flex gap-4 pb-6 last:pb-0">
      <div className="relative flex w-9 shrink-0 justify-center">
        <span className="z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/85 bg-white/75 text-[#244C3A] shadow-xs backdrop-blur-md">
          <Wrench className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="absolute bottom-0 top-9 w-px bg-[#244C3A]/15 last:hidden" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1 border-b border-[#244C3A]/10 pb-5 last:border-0 last:pb-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#252C29]">{componentName}</h3>
            <p className="mt-0.5 text-xs font-medium text-[#5F6C64]">{formatDate(log.date)}</p>
          </div>
          <span className="rounded-full border border-white/85 bg-white/65 px-3 py-1 tabular-nums text-xs font-bold text-[#303936] backdrop-blur-md">
            {formatKilometers(log.odometerAtService)}
          </span>
        </div>
        {(log.notes || log.cost !== undefined) && (
          <div className="mt-2 flex flex-wrap items-start justify-between gap-2 text-xs text-[#4E5A53]">
            {log.notes && <p className="max-w-lg leading-relaxed">{log.notes}</p>}
            {log.cost !== undefined && (
              <span className="tabular-nums text-sm font-extrabold text-[#244C3A]">
                {new Intl.NumberFormat('en-PH', {
                  style: 'currency',
                  currency: 'PHP',
                  maximumFractionDigits: 2,
                }).format(log.cost)}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-xl font-extrabold tracking-tight text-[#252C29] sm:text-2xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

export function QuickAction({
  icon: Icon,
  label,
  onClick,
  tone = 'green',
}: {
  icon: typeof Activity;
  label: string;
  onClick: () => void;
  tone?: 'green' | 'amber' | 'graphite';
}) {
  const toneClass = {
    green: 'bg-[#244C3A]/12 text-[#244C3A] group-hover:bg-[#244C3A] group-hover:text-white',
    amber: 'bg-[#D88A35]/16 text-[#885716] group-hover:bg-[#D88A35] group-hover:text-white',
    graphite: 'bg-[#303936]/10 text-[#303936] group-hover:bg-[#303936] group-hover:text-white',
  }[tone];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${glassPanelClass} group flex min-h-[72px] items-center gap-3 rounded-[22px] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/70 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] sm:p-4`}
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${toneClass}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 text-xs font-bold leading-5 text-[#252C29] sm:text-sm">
        {label}
      </span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#747D77] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#244C3A]" aria-hidden="true" />
    </button>
  );
}

export function DetailMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">{label}</p>
      <p className="mt-1 truncate text-sm font-extrabold text-[#252C29]">{value}</p>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  detail,
  action,
}: {
  icon: typeof Activity;
  title: string;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <div
      className={`${glassPanelClass} garahe-widget-enter flex flex-col items-center justify-center rounded-[26px] border-dashed px-6 py-11 text-center`}
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/85 bg-white/70 text-[#244C3A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-3.5 text-base font-extrabold tracking-tight text-[#252C29]">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed font-medium text-[#5F6C64] sm:text-sm">
        {detail}
      </p>
      {action}
    </div>
  );
}

export function HealthStrip({
  counts,
  total,
  activeFilter,
  onFilter,
}: {
  counts: { good: number; due_soon: number; overdue: number };
  total: number;
  activeFilter: MaintenanceFilter;
  onFilter: (filter: MaintenanceFilter) => void;
}) {
  const unknown = Math.max(0, total - counts.good - counts.due_soon - counts.overdue);
  const filterCards: Array<{
    id: MaintenanceFilter;
    label: string;
    count: number;
    className: string;
  }> = [
    { id: 'all', label: 'Tracked', count: total, className: 'text-[#252C29]' },
    { id: 'good', label: 'Good', count: counts.good, className: 'text-[#1D6A40]' },
    { id: 'due_soon', label: 'Due soon', count: counts.due_soon, className: 'text-[#885716]' },
    { id: 'overdue', label: 'Overdue', count: counts.overdue, className: 'text-[#A53F39]' },
  ];

  return (
    <section
      className={`${glassPanelClass} overflow-hidden rounded-[26px] p-4 sm:p-5`}
      aria-label="Maintenance health overview"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
            Vehicle condition
          </p>
          <p className="mt-1 text-base font-extrabold text-[#252C29]">
            {total} tracked {total === 1 ? 'component' : 'components'}
          </p>
        </div>
        <p className="text-xs font-medium text-[#5F6C64]">Select a status to filter</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {filterCards.map((card) => (
          <button
            key={card.id}
            type="button"
            aria-pressed={activeFilter === card.id}
            onClick={() => onFilter(card.id)}
            className={`min-h-[72px] rounded-2xl border px-3.5 py-2.5 text-left backdrop-blur-md transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
              activeFilter === card.id
                ? 'border-[#244C3A]/35 bg-white/85 shadow-xs'
                : 'border-white/75 bg-white/45 hover:bg-white/65'
            }`}
          >
            <span className={`block tabular-nums text-2xl font-extrabold ${card.className}`}>
              {card.count}
            </span>
            <span className="mt-0.5 block text-xs font-semibold text-[#5F6C64]">
              {card.label}
            </span>
          </button>
        ))}
      </div>
      <div
        className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#244C3A]/10"
        role="img"
        aria-label={`${counts.good} good, ${counts.due_soon} due soon, ${counts.overdue} overdue, ${unknown} without a valid schedule`}
      >
        {total > 0 && (
          <>
            <span
              className="bg-[#268451] transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${(counts.good / total) * 100}%` }}
            />
            <span
              className="bg-[#D99A32] transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${(counts.due_soon / total) * 100}%` }}
            />
            <span
              className="bg-[#CC4B45] transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${(counts.overdue / total) * 100}%` }}
            />
            <span
              className="bg-[#B9C2BA] transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${(unknown / total) * 100}%` }}
            />
          </>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-[#5F6C64]">
        <span>
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#268451]" />
          Good
        </span>
        <span>
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#D99A32]" />
          Due soon
        </span>
        <span>
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#CC4B45]" />
          Overdue
        </span>
        {unknown > 0 && (
          <span>
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#B9C2BA]" />
            No schedule
          </span>
        )}
      </div>
    </section>
  );
}

export function LtoSummary({
  schedule,
  plateNumber,
}: {
  schedule: ReturnType<typeof getLtoSchedule>;
  plateNumber: string;
}) {
  return (
    <article className="relative overflow-hidden rounded-[26px] border border-white/80 bg-[#FBF4E6]/58 p-5 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(128,86,22,0.18),inset_0_1px_1px_rgba(255,255,255,0.95)] sm:p-6">
      <div
        className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border border-[#BD9B6F]/25"
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#805616]">
            LTO renewal window
          </p>
          {schedule ? (
            <>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#252C29]">
                {schedule.month}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#74654F]">{schedule.week}</p>
            </>
          ) : (
            <p className="mt-2 max-w-xs text-sm font-semibold leading-5 text-[#4F483D]">
              Add a complete plate number to see your renewal timing.
            </p>
          )}
        </div>
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/85 bg-white/70 text-[#A36B29] backdrop-blur-md">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="relative mt-4 text-xs font-medium text-[#74654F]">
        Based on plate {plateNumber || 'not added'}
      </p>
      <Link
        to="/registration"
        className="relative mt-3 inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-[#704B20] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#704B20]"
      >
        View registration details <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </article>
  );
}

export function ServiceHistoryList({
  logs,
  componentById,
  compact = false,
}: {
  logs: ServiceLog[];
  componentById: Map<number, ComponentRecord>;
  compact?: boolean;
}) {
  return (
    <div className={compact ? '' : `${glassPanelClass} rounded-[26px] p-5 sm:p-7`}>
      {logs.map((log) => {
        const record = componentById.get(log.trackedComponentId);
        const name = record?.guide?.name ?? 'Maintenance item';
        const key = log.id ?? `${log.trackedComponentId}-${log.date}-${log.odometerAtService}`;
        if (!compact && record) {
          return (
            <Link
              key={key}
              to={`/maintenance/components/${log.trackedComponentId}?tab=service-log`}
              className="block rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
            >
              <ServiceLogItem log={log} componentName={name} />
            </Link>
          );
        }
        return <ServiceLogItem key={key} log={log} componentName={name} />;
      })}
    </div>
  );
}