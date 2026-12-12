import { useState } from 'react';
import {
  CalendarDays,
  Check,
  CircleAlert,
  ClipboardCheck,
  Pencil,
} from 'lucide-react';
import type { RegistrationRequirementId, UserVehicle } from '../../../domain/vehicle/models';
import { getLtoSchedule } from '../../../domain/vehicle/calculations';
import {
  EMPTY_REGISTRATION_CHECKLIST,
  REGISTRATION_REQUIREMENTS,
} from '../../../domain/vehicle/registrationRequirements';
import { RealPlateStudio } from './RealPlateStudio';

export interface RegistrationTabProps {
  vehicle: UserVehicle;
  ltoSchedule: ReturnType<typeof getLtoSchedule>;
  openEditDialog: () => void;
  onToggleRequirement: (
    requirementId: RegistrationRequirementId,
    completed: boolean
  ) => Promise<void>;
}

const glassSurface =
  'border border-white/80 bg-white/48 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]';

function formatDateRange(startDate: Date, endDate: Date) {
  if (
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getFullYear() === endDate.getFullYear()
  ) {
    const month = new Intl.DateTimeFormat('en-PH', { month: 'long' }).format(startDate);
    return `${month} ${startDate.getDate()}–${endDate.getDate()}, ${startDate.getFullYear()}`;
  }

  const dateFormatter = new Intl.DateTimeFormat('en-PH', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  return `${dateFormatter.format(startDate)} – ${dateFormatter.format(endDate)}`;
}

export default function RegistrationTab({
  vehicle,
  ltoSchedule,
  openEditDialog,
  onToggleRequirement,
}: RegistrationTabProps) {
  const [pendingRequirement, setPendingRequirement] =
    useState<RegistrationRequirementId | null>(null);
  const checklist = { ...EMPTY_REGISTRATION_CHECKLIST, ...vehicle.registrationChecklist };
  const completedCount = REGISTRATION_REQUIREMENTS.filter((item) => checklist[item.id]).length;
  const checklistPercent =
    REGISTRATION_REQUIREMENTS.length > 0
      ? Math.round((completedCount / REGISTRATION_REQUIREMENTS.length) * 100)
      : 0;

  const toggleRequirement = async (
    requirementId: RegistrationRequirementId,
    completed: boolean
  ) => {
    setPendingRequirement(requirementId);
    try {
      await onToggleRequirement(requirementId, completed);
    } finally {
      setPendingRequirement(null);
    }
  };

  const status = ltoSchedule?.status;
  const statusLabel =
    status === 'within_window'
      ? 'Within renewal window'
      : status === 'past_due'
        ? 'Past due'
        : 'Upcoming';
  const statusStyle =
    status === 'within_window'
      ? 'border-[#268451]/25 bg-[#268451]/14 text-[#1D6A40]'
      : status === 'past_due'
        ? 'border-[#CC4B45]/25 bg-[#CC4B45]/14 text-[#A53F39]'
        : 'border-[#D99A32]/30 bg-[#D99A32]/16 text-[#805616]';

  return (
    <div className="flex flex-col gap-4 pb-24 lg:grid lg:grid-cols-[minmax(360px,460px)_minmax(0,1fr)] lg:items-start lg:gap-5 lg:pb-6">
      {/* 1. LEFT STICKY HERO: CUSTOMIZABLE REAL PLATE STUDIO + COUNTDOWN */}
      <aside className="garahe-widget-enter relative overflow-hidden rounded-[28px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] p-5 text-white shadow-[0_24px_56px_-28px_rgba(16,42,30,0.82),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-6 lg:sticky lg:top-6">
        <div
          className="garahe-hero-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(168,207,178,0.3),transparent_52%),radial-gradient(circle_at_15%_88%,rgba(216,138,53,0.24),transparent_48%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D8C393]" aria-hidden="true" />
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/90">
                  Vehicle plate &amp; renewal
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                {vehicle.name}
              </h2>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-[#F2DCAA] backdrop-blur-md">
              <CalendarDays className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          {/* Interactive Real-Life Plate Studio */}
          <RealPlateStudio
            vehicleKey={String(vehicle.id ?? vehicle.name)}
            vehicleType={vehicle.type}
            plateNumber={vehicle.plateNumber}
            onEditVehiclePlate={openEditDialog}
          />

          {/* Countdown Sub-Panel
          <div className="rounded-2xl border border-white/18 bg-black/20 p-4 backdrop-blur-md">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
              <Clock3 className="h-3.5 w-3.5 text-[#D8C393]" aria-hidden="true" />
              Renewal countdown
            </p>
            {countdownValue !== undefined ? (
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="tabular-nums text-5xl font-black leading-none tracking-tight text-[#F2DCAA]">
                  {countdownValue}
                </span>
                <span className="text-xs font-semibold text-white/80">{countdownLabel}</span>
              </div>
            ) : (
              <p className="mt-2 text-sm font-semibold text-white/85">
                Add your plate number to calculate your renewal countdown.
              </p>
            )}
            <p className="mt-2.5 text-[11px] leading-relaxed text-white/60">
              Estimate only. Confirm your exact renewal dates with official registration channels.
            </p>
          </div>*/}
        </div>
      </aside>

      {/* 2. RIGHT COLUMN: RENEWAL CALENDAR + PREPARATION CHECKLIST + HOW IT WORKS */}
      <div className="min-w-0 space-y-4">
        {/* Renewal Window Calendar Card */}
        <section
          style={{ animationDelay: '55ms' }}
          className="garahe-widget-enter overflow-hidden rounded-[26px] border border-[#E8D5B5]/85 bg-[#FBF4E6]/62 p-5 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(128,86,22,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#805616]">
              Plate-based renewal estimate
            </p>
            {ltoSchedule && (
              <span
                className={`inline-flex min-h-7 items-center rounded-full border px-3 text-xs font-bold backdrop-blur-md ${statusStyle}`}
              >
                {statusLabel}
              </span>
            )}
          </div>

          {ltoSchedule ? (
            <>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="text-3xl font-black leading-none tracking-tight text-[#252C29] sm:text-4xl">
                    {ltoSchedule.month}{' '}
                    <span className="tabular-nums text-[#805616]">{ltoSchedule.year}</span>
                  </h3>
                  <p className="mt-1.5 text-sm font-bold text-[#5B594B]">{ltoSchedule.week}</p>
                </div>

                <div className="rounded-2xl border border-white/85 bg-white/65 px-3.5 py-2 text-right backdrop-blur-md">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7B6443]">
                    Target window
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-[#252C29]">
                    {formatDateRange(ltoSchedule.startDate, ltoSchedule.endDate)}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs font-medium text-[#74654F]">
                {status === 'past_due' &&
                  "This year's window has passed; your next upcoming window is shown."}
                {status === 'within_window' &&
                  `Today falls within your estimated ${ltoSchedule.month} renewal window.`}
                {status === 'upcoming' && 'Your next estimated renewal window is approaching.'}
              </p>

              {/* 4-Week Visual Calendar Strip */}
              <div
                className="mt-5 grid grid-cols-4 gap-2"
                role="group"
                aria-label="Renewal week within the month"
              >
                {[
                  ['Week 1', '1–7'],
                  ['Week 2', '8–14'],
                  ['Week 3', '15–21'],
                  ['Week 4', '22–end'],
                ].map(([label, range], index) => {
                  const isActive = index + 1 === ltoSchedule.weekNumber;
                  return (
                    <div
                      key={label}
                      className={`rounded-2xl border px-2.5 py-2.5 text-center transition ${
                        isActive
                          ? 'border-[#244C3A] bg-[#244C3A] text-white shadow-sm'
                          : 'border-white/80 bg-white/55 text-[#74654F]'
                      }`}
                    >
                      <p className="text-xs font-extrabold">{label}</p>
                      <p
                        className={`mt-0.5 tabular-nums text-[11px] font-semibold ${
                          isActive ? 'text-[#F2DCAA]' : 'text-[#8B7D68]'
                        }`}
                      >
                        {range}
                      </p>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="mt-4">
              <h3 className="text-2xl font-extrabold tracking-tight text-[#252C29]">
                Your renewal window starts with your plate.
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#665B49]">
                Add a complete plate number with at least three ending digits to estimate your
                renewal month and week.
              </p>
              <button
                type="button"
                onClick={openEditDialog}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#244C3A] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#193A2A] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Add or edit plate number
              </button>
            </div>
          )}
        </section>

        {/* Preparation Checklist Card */}
        <section
          style={{ animationDelay: '110ms' }}
          className={`${glassSurface} garahe-widget-enter rounded-[26px] p-5 sm:p-6`}
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5F6C64]">
                Preparation list
              </p>
              <h3 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#252C29]">
                Registration checklist
              </h3>
            </div>
            <span
              className="rounded-full border border-white/85 bg-white/70 px-3 py-1 tabular-nums text-xs font-extrabold text-[#244C3A]"
              aria-live="polite"
            >
              {completedCount} / {REGISTRATION_REQUIREMENTS.length} ready
            </span>
          </div>

          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-[#244C3A]/10"
            role="progressbar"
            aria-label="Registration preparation progress"
            aria-valuemin={0}
            aria-valuemax={REGISTRATION_REQUIREMENTS.length}
            aria-valuenow={completedCount}
          >
            <div
              className="h-full rounded-full bg-[#268451] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ width: `${checklistPercent}%` }}
            />
          </div>

          <div className="mt-4 space-y-2">
            {REGISTRATION_REQUIREMENTS.map((item, index) => {
              const checked = checklist[item.id];
              const isPending = pendingRequirement === item.id;
              return (
                <label
                  key={item.id}
                  className={`group flex min-h-[72px] cursor-pointer items-center gap-3.5 rounded-2xl border px-3.5 py-3 backdrop-blur-md transition-all sm:gap-4 ${
                    checked
                      ? 'border-[#268451]/30 bg-[#E6EFE8]/75'
                      : 'border-white/80 bg-white/55 hover:bg-white/80'
                  } ${isPending ? 'opacity-60' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={pendingRequirement !== null}
                    onChange={(event) =>
                      void toggleRequirement(item.id, event.currentTarget.checked)
                    }
                    aria-label={`${item.title}: ${item.description}`}
                    className="peer sr-only"
                  />
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9D2C9] bg-white text-transparent transition peer-checked:border-[#268451] peer-checked:bg-[#268451] peer-checked:text-white peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-[#244C3A] peer-focus-visible:ring-offset-2">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-sm font-bold ${
                        checked ? 'text-[#1D6A40] line-through decoration-[#268451]/45' : 'text-[#252C29]'
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[#5F6C64]">
                      {item.description}
                    </span>
                  </span>
                  <span
                    className={`hidden shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold sm:inline-block ${
                      checked
                        ? 'bg-[#268451]/15 text-[#1D6A40]'
                        : 'bg-black/5 text-[#5F6C64]'
                    }`}
                  >
                    {checked ? 'Ready' : 'To do'}
                  </span>
                  <span className="sr-only">{`Item ${index + 1} of ${REGISTRATION_REQUIREMENTS.length}`}</span>
                </label>
              );
            })}
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#5F6C64]">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#A36B29]" aria-hidden="true" />
            This is a personal preparation checklist; always confirm current requirements before
            your renewal visit.
          </p>
        </section>

        {/* How the Plate Schedule Works Card */}
        <section
          style={{ animationDelay: '165ms' }}
          className={`${glassSurface} garahe-widget-enter rounded-[26px] p-5 sm:p-6`}
        >
          <div className="flex items-center gap-2 text-[#244C3A]">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <p className="text-[11px] font-bold uppercase tracking-[0.12em]">
              How this estimate works
            </p>
          </div>
          <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-[#252C29]">
            Two ending digits set your window.
          </h3>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-white/85 bg-white/60 p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#244C3A] tabular-nums text-xs font-extrabold text-white">
                01
              </span>
              <p className="text-xs leading-relaxed font-medium text-[#4E5A53]">
                The <strong className="text-[#252C29]">last plate digit</strong> sets the renewal
                month: 1–9 map to January–September; 0 maps to October.
              </p>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-white/85 bg-white/60 p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#244C3A] tabular-nums text-xs font-extrabold text-white">
                02
              </span>
              <p className="text-xs leading-relaxed font-medium text-[#4E5A53]">
                The <strong className="text-[#252C29]">second-to-last digit</strong> sets the
                week: 1–3, 4–6, 7–8, or 9–0.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}