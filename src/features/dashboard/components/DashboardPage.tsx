import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bike,
  CalendarDays,
  Car,
  Check,
  Clock3,
  FilePlus2,
  Gauge,
  History,
  Move,
  Pencil,
  RotateCcw,
  Route,
  Wallet,
  Wrench,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  VEHICLE_CATALOG,
  getSavedVehicleImageUrl,
} from '../../../shared/data/vehicleModels';
import type { ServiceLog, UserVehicle } from '../../../domain/vehicle/models';
import type { ComponentRecord } from '../../../domain/vehicle/types';
import { formatDate, getStatusCopy } from '../../../domain/vehicle/utils';
import type { getLtoSchedule } from '../../../domain/vehicle/calculations';

const glassCard =
  'garahe-widget-enter group relative flex min-h-0 min-w-0 flex-col justify-between gap-2 overflow-hidden rounded-[22px] border border-white/80 bg-white/45 p-3 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_12px_32px_-16px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-white/65 hover:shadow-[0_18px_36px_-18px_rgba(24,48,36,0.22),inset_0_1px_1px_rgba(255,255,255,1)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] sm:p-4';

const widgetLabelClass =
  'flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#55635A] sm:text-xs';

type ItemStatus = 'good' | 'due_soon' | 'overdue' | 'unknown';

interface HeroImageTransform {
  x: number;
  y: number;
  scale: number;
}

const DEFAULT_HERO_TRANSFORM: HeroImageTransform = { x: 12, y: 36, scale: 1.48 };

function resolveSelectedVehicleImage(vehicle: UserVehicle): string | undefined {
  // 1. Direct saved photo from onboarding color variant selection or custom upload
  if (vehicle.imageUrl?.trim()) {
    return vehicle.imageUrl.trim();
  }

  // 2. Match selected model + version + color in VEHICLE_CATALOG
  const normalizedName = vehicle.name.trim().toLowerCase();
  const normalizedMfg = vehicle.manufacturer?.trim().toLowerCase();
  const catalogModel =
    VEHICLE_CATALOG.find(
      (item) =>
        item.name.trim().toLowerCase() === normalizedName &&
        (!normalizedMfg || item.manufacturer.trim().toLowerCase() === normalizedMfg)
    ) ??
    VEHICLE_CATALOG.find((item) => item.name.trim().toLowerCase() === normalizedName);

  if (catalogModel) {
    const versionVariants =
      vehicle.modelVersion && catalogModel.colorVariantsByVersion?.[vehicle.modelVersion]
        ? catalogModel.colorVariantsByVersion[vehicle.modelVersion]
        : [];
    const allVariants = [
      ...versionVariants,
      ...(catalogModel.colorVariants ?? []),
      ...Object.values(catalogModel.colorVariantsByVersion ?? {}).flat(),
    ];

    const targetColor = vehicle.colorName?.trim().toLowerCase();
    const targetHex = vehicle.colorHex?.trim().toLowerCase();
    const matchedVariant = allVariants.find(
      (variant) =>
        (targetColor && variant.name.trim().toLowerCase() === targetColor) ||
        (targetHex && variant.hex.trim().toLowerCase() === targetHex)
    );

    if (matchedVariant?.imageUrl) {
      return matchedVariant.imageUrl;
    }
    if (catalogModel.imageUrl) {
      return catalogModel.imageUrl;
    }
  }

  // 3. Legacy fallback helper
  return getSavedVehicleImageUrl(vehicle);
}

function statusColor(status: ItemStatus): string {
  if (status === 'overdue') return '#CC4B45';
  if (status === 'due_soon') return '#D99A32';
  if (status === 'good') return '#268451';
  return '#89938B';
}

function getHeroStorageKey(vehicle: UserVehicle): string {
  return `garahe:hero-image-pos:${vehicle.id ?? vehicle.name}`;
}

function getLastUpdatedLabel(value: string): string {
  const updatedAt = new Date(value);
  if (Number.isNaN(updatedAt.getTime())) return 'Date unavailable';

  const today = new Date();
  const dayStart = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const daysAgo = Math.floor((dayStart(today) - dayStart(updatedAt)) / 86_400_000);

  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  return updatedAt.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
}

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function formatPesos(value: number): string {
  return `₱${value.toLocaleString('en-PH', { maximumFractionDigits: 2 })}`;
}

function loadHeroTransform(vehicle: UserVehicle): HeroImageTransform {
  if (typeof window === 'undefined') return DEFAULT_HERO_TRANSFORM;
  try {
    const raw = window.localStorage.getItem(getHeroStorageKey(vehicle));
    if (!raw) return DEFAULT_HERO_TRANSFORM;
    const parsed = JSON.parse(raw) as Partial<HeroImageTransform>;
    if (
      typeof parsed.x === 'number' &&
      typeof parsed.y === 'number' &&
      typeof parsed.scale === 'number'
    ) {
      return {
        x: parsed.x,
        y: parsed.y,
        scale: Math.min(2.2, Math.max(0.75, parsed.scale)),
      };
    }
  } catch {
    // Ignore storage read errors and fall back to default framing
  }
  return DEFAULT_HERO_TRANSFORM;
}

/** Mechanical Rolling-Drum Odometer (100% driven by manual odometer input) */
function MechanicalOdometer({
  value,
  ready,
}: {
  value: number;
  ready: boolean;
}) {
  const digits = String(Math.max(0, Math.round(value)))
    .padStart(6, '0')
    .split('')
    .map(Number);

  return (
    <div className="relative z-10 flex flex-col gap-2">
      <div
        className="inline-flex w-fit items-center gap-[3px] rounded-xl border border-white/15 bg-[#0F241B]/80 p-1.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.45)]"
        aria-hidden="true"
      >
        {digits.map((digit, idx) => {
          const isLastDigit = idx === digits.length - 1;
          const translateY = ready ? digit * 10 : 0;
          return (
            <div
              key={`${idx}-${digits.length}`}
              className={`relative h-8 w-5 overflow-hidden rounded-[6px] border sm:h-10 sm:w-7 lg:h-11 lg:w-8 ${
                isLastDigit
                  ? 'border-[#D8C393]/40 bg-[#2C3A33] text-[#F2DCAA]'
                  : 'border-white/10 bg-[#173025] text-white'
              } shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]`}
            >
              <div
                className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translateY(-${translateY}%)`,
                  transitionDelay: `${idx * 45}ms`,
                }}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span
                    key={n}
                    className="flex h-8 w-full shrink-0 items-center justify-center tabular-nums text-base font-black leading-none sm:h-10 sm:text-xl lg:h-11 lg:text-2xl"
                  >
                    {n}
                  </span>
                ))}
              </div>
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/25" />
            </div>
          );
        })}
        <span className="ml-1.5 pr-1 text-[10px] font-bold uppercase tracking-wider text-white/65 sm:text-xs">
          km
        </span>
      </div>

      {/* Subtle mechanical scale ticks */}
      <div
        className="hidden items-end justify-between gap-1 opacity-35 transition-opacity duration-300 group-hover:opacity-70 sm:flex"
        aria-hidden="true"
      >
        {Array.from({ length: 21 }).map((_, idx) => (
          <span
            key={idx}
            className={`w-[2px] rounded-full ${
              idx % 5 === 0
                ? 'h-2.5 bg-[#D8C393]'
                : idx % 2 === 0
                  ? 'h-1.5 bg-white/70'
                  : 'h-1 bg-white/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/** Component Wear Horizontal Bar Graph (Calculated offline from manual intervals) */
function ComponentWearGraph({
  records,
  ready,
}: {
  records: ComponentRecord[];
  ready: boolean;
}) {
  const topWear = useMemo(() => {
    return [...records]
      .filter((r) => r.health)
      .sort((a, b) => (b.health?.progressPercent ?? 0) - (a.health?.progressPercent ?? 0))
      .slice(0, 4);
  }, [records]);

  if (topWear.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center text-xs text-[#747D77]">
        Add components to track wear
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-2">
      {topWear.map((item, idx) => {
        const pct = item.health?.progressPercent ?? 0;
        const status = (item.health?.status ?? 'good') as ItemStatus;
        const barColor = statusColor(status);

        return (
          <div key={item.tracked.id ?? idx} className="space-y-0.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-semibold text-[#252C29]">
                {item.guide?.name ?? 'Component'}
              </span>
              <span className="shrink-0 tabular-nums font-bold" style={{ color: barColor }}>
                {pct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#244C3A]/10">
              <div
                className="h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: `${ready ? Math.max(6, pct) : 0}%`,
                  backgroundColor: barColor,
                  transitionDelay: `${idx * 65}ms`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Offline Service Spend / Activity Sparkline from Manual Service Logs */
function ServiceSparkline({ logs }: { logs: ServiceLog[] }) {
  const points = useMemo(() => {
    const recent = [...logs].slice(0, 6).reverse();
    if (recent.length < 2) return null;

    const costs = recent.map((l) => l.cost ?? 0);
    const useCost = costs.filter((c) => c > 0).length >= 2;
    const values = useCost ? costs : recent.map((l) => l.odometerAtService);

    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;

    const coords = values.map((val, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 30 - ((val - min) / span) * 22;
      return { x, y };
    });

    const linePath = coords
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L 100 36 L 0 36 Z`;

    return { linePath, areaPath, last: coords[coords.length - 1] };
  }, [logs]);

  if (!points) {
    return (
      <div className="flex h-8 items-center gap-1 opacity-45" aria-hidden="true">
        <span className="h-px flex-1 bg-[#244C3A]/30" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#244C3A]" />
        <span className="h-px w-6 bg-[#244C3A]/30" />
      </div>
    );
  }

  return (
    <svg
      className="h-9 w-full overflow-visible"
      viewBox="0 0 100 36"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="garaheSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#244C3A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#244C3A" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={points.areaPath} fill="url(#garaheSparkFill)" />
      <path
        d={points.linePath}
        fill="none"
        stroke="#244C3A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={points.last.x}
        cy={points.last.y}
        r="3"
        fill="#244C3A"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export interface DashboardPageProps {
  vehicle: UserVehicle;
  vehicles: UserVehicle[];
  vehicleTypeLabel: string;
  goodPercent: number;
  counts: { good: number; due_soon: number; overdue: number };
  isLoading: boolean;
  componentRecords: ComponentRecord[];
  serviceLogs: ServiceLog[];
  openOdometerDialog: () => void;
  openServiceDialog: () => void;
  openEditVehicle: () => void;
  onSelectVehicle: (vehicleId: number) => void;
  ltoSchedule: ReturnType<typeof getLtoSchedule>;
}

export default function DashboardPage({
  vehicle,
  vehicles,
  vehicleTypeLabel,
  goodPercent,
  counts,
  isLoading,
  componentRecords,
  serviceLogs,
  openOdometerDialog,
  openServiceDialog,
  openEditVehicle,
  onSelectVehicle,
  ltoSchedule,
}: DashboardPageProps) {
  const [gaugesReady, setGaugesReady] = useState(false);

  // Hero Image Reposition State (stored offline per vehicle in localStorage)
  const [isRepositioning, setIsRepositioning] = useState(false);
  const [heroTransform, setHeroTransform] = useState<HeroImageTransform>(() =>
    loadHeroTransform(vehicle)
  );
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  useEffect(() => {
    setHeroTransform(loadHeroTransform(vehicle));
    setIsRepositioning(false);
  }, [vehicle.id, vehicle.name]);

  const persistHeroTransform = (next: HeroImageTransform) => {
    setHeroTransform(next);
    try {
      window.localStorage.setItem(getHeroStorageKey(vehicle), JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleImagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isRepositioning) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: heroTransform.x,
      originY: heroTransform.y,
    };
  };

  const handleImagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isRepositioning || !dragStateRef.current) return;
    if (dragStateRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    setHeroTransform((prev) => ({
      ...prev,
      x: Math.max(-220, Math.min(220, Math.round(dragStateRef.current!.originX + dx))),
      y: Math.max(-220, Math.min(220, Math.round(dragStateRef.current!.originY + dy))),
    }));
  };

  const handleImagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current || dragStateRef.current.pointerId !== e.pointerId) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    dragStateRef.current = null;
    persistHeroTransform(heroTransform);
  };

  const adjustHeroScale = (delta: number) => {
    const next: HeroImageTransform = {
      ...heroTransform,
      scale: Number(Math.min(2.2, Math.max(0.75, heroTransform.scale + delta)).toFixed(2)),
    };
    persistHeroTransform(next);
  };

  const resetHeroTransform = () => {
    persistHeroTransform(DEFAULT_HERO_TRANSFORM);
  };

  useEffect(() => {
    setGaugesReady(false);
    const id = requestAnimationFrame(() => setGaugesReady(true));
    return () => cancelAnimationFrame(id);
  }, [vehicle.id, vehicle.currentOdometer, goodPercent]);

  const vehicleImageUrl = useMemo(
    () => resolveSelectedVehicleImage(vehicle),
    [vehicle]
  );

  const nextMaintenance = componentRecords.find((record) => record.health);
  const latestService = serviceLogs[0];
  const latestServiceComponent = latestService
    ? componentRecords.find((record) => record.tracked.id === latestService.trackedComponentId)
    : undefined;

  const totalLoggedSpend = useMemo(
    () => serviceLogs.reduce((sum, log) => sum + (log.cost ?? 0), 0),
    [serviceLogs]
  );
  const currentMonthKey = getCurrentMonthKey();
  const thisMonthSpend = useMemo(
    () =>
      serviceLogs.reduce(
        (sum, log) => sum + (log.date.startsWith(currentMonthKey) ? log.cost ?? 0 : 0),
        0
      ),
    [currentMonthKey, serviceLogs]
  );
  const costedServiceCount = serviceLogs.filter((log) => log.cost !== undefined).length;
  const averageServiceSpend =
    costedServiceCount > 0 ? totalLoggedSpend / costedServiceCount : 0;

  const maintenanceSummary = isLoading
    ? 'Checking…'
    : counts.overdue > 0
      ? `${counts.overdue} overdue`
      : counts.due_soon > 0
        ? `${counts.due_soon} due soon`
        : componentRecords.length > 0
          ? 'All good'
          : 'No schedule';

  const maintenanceCount = counts.good + counts.due_soon + counts.overdue;
  const maintenanceIndicator =
    isLoading || maintenanceCount === 0
      ? '#89938B'
      : counts.overdue > 0
        ? '#CC4B45'
        : counts.due_soon > 0
          ? '#D99A32'
          : '#268451';

  const nextServiceStatus = nextMaintenance?.health?.status;
  const nextServiceGlass =
    nextServiceStatus === 'overdue'
      ? 'border-white/75 bg-[#FCEBE8]/40 hover:bg-[#FCEBE8]/55'
      : nextServiceStatus === 'due_soon'
        ? 'border-white/75 bg-[#FBF2E1]/40 hover:bg-[#FBF2E1]/55'
        : 'border-white/75 bg-[#E6EFE8]/40 hover:bg-[#E6EFE8]/55';

  const nextServiceProgress =
    nextServiceStatus === 'overdue'
      ? 'bg-[#CC4B45]'
      : nextServiceStatus === 'due_soon'
        ? 'bg-[#D99A32]'
        : 'bg-[#244C3A]';

  // Radial Health Gauge math
  const gaugeRadius = 27;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const animatedGoodPercent = gaugesReady ? goodPercent : 0;
  const gaugeOffset =
    gaugeCircumference - (animatedGoodPercent / 100) * gaugeCircumference;
  const animatedNextProgress =
    gaugesReady && nextMaintenance?.health
      ? nextMaintenance.health.progressPercent
      : 0;

  const monthlyProjectedKm =
    vehicle.weeklyDistanceKm > 0 ? Math.round(vehicle.weeklyDistanceKm * 4.33) : 0;

  return (
    <div className="relative flex flex-col gap-3 pb-24 lg:grid lg:h-full lg:min-h-0 lg:grid-cols-[minmax(0,33.333vw)_minmax(0,1fr)] lg:grid-rows-1 lg:gap-3.5 lg:pb-0">
      {/* VERTICAL HERO SECTION */}
      <section
        key={`hero-${vehicle.id}`}
        className={`garahe-vehicle-hero relative isolate h-[280px] shrink-0 overflow-hidden rounded-[28px] border bg-[#1E3F30] text-white shadow-[0_24px_60px_-34px_rgba(16,42,30,0.75),inset_0_1px_0_rgba(255,255,255,0.28)] transition-colors sm:h-[340px] lg:h-full lg:min-h-0 lg:rounded-[30px] ${
          isRepositioning ? 'border-[#D8C393] ring-2 ring-[#D8C393]/60' : 'border-white/25'
        }`}
      >
        {/* Animated Studio Spotlight (tinted subtly to selected vehicle color) */}
        <div
          className="garahe-hero-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(168,207,178,0.38),transparent_52%),radial-gradient(circle_at_18%_85%,rgba(216,138,53,0.24),transparent_48%)]"
          style={
            vehicle.colorHex
              ? {
                  background: `radial-gradient(circle at 78% 28%, ${vehicle.colorHex}55, transparent 54%), radial-gradient(circle at 18% 85%, rgba(216,138,53,0.24), transparent 48%)`,
                }
              : undefined
          }
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0D1E16]/85 via-[#153124]/25 to-transparent"
          aria-hidden="true"
        />

        {/* LAYER 1 (z-10): STAGGERED TEXT BEHIND THE IMAGE */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-4 sm:p-6 lg:p-7">
          <div className="min-w-0 pr-12 lg:pr-28">
            <div
              style={{ animationDelay: '40ms' }}
              className="garahe-hero-text-enter inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#D8C393]" aria-hidden="true" />
              <p className="truncate text-[9px] font-bold uppercase tracking-[0.2em] text-white/90 sm:text-[10px]">
                {vehicle.manufacturer || vehicleTypeLabel}
              </p>
            </div>

            <h2
              style={{ animationDelay: '110ms' }}
              className="garahe-hero-text-enter garahe-sport-title mt-2 max-w-[14ch] text-4xl font-black uppercase italic leading-[0.86] tracking-[-0.04em] text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.3)] sm:text-5xl lg:text-6xl xl:text-7xl"
            >
              {vehicle.name}
              {vehicle.modelVersion && (
                <span className="ml-1.5 inline-block align-baseline text-[0.46em] font-extrabold tracking-normal text-[#E5CE9A]">
                  {vehicle.modelVersion}
                </span>
              )}
            </h2>

            <p
              style={{ animationDelay: '180ms' }}
              className="garahe-hero-text-enter mt-1.5 text-[10px] font-medium tracking-wide text-white/75 sm:text-xs"
            >
              {vehicleTypeLabel}
            </p>
          </div>
        </div>

        {/* LAYER 2 (z-20): ROLL-IN ANIMATED WRAPPER + DRAGGABLE VEHICLE IMAGE */}
        <div
          onPointerDown={handleImagePointerDown}
          onPointerMove={handleImagePointerMove}
          onPointerUp={handleImagePointerUp}
          onPointerCancel={handleImagePointerUp}
          className={`absolute inset-0 z-20 flex items-center justify-center overflow-hidden ${
            isRepositioning
              ? 'cursor-grab touch-none active:cursor-grabbing'
              : 'pointer-events-none'
          }`}
          aria-label={isRepositioning ? 'Drag to reposition vehicle image' : undefined}
        >
          <div className="garahe-hero-vehicle-enter flex h-full w-full items-center justify-center">
            {vehicleImageUrl ? (
              <img
                key={vehicleImageUrl}
                src={vehicleImageUrl}
                alt={`${vehicle.name}${vehicle.colorName ? ` in ${vehicle.colorName}` : ''}`}
                draggable={false}
                style={{
                  transform: `translate3d(${heroTransform.x}px, ${heroTransform.y}px, 0) scale(${heroTransform.scale})`,
                }}
                className="h-[115%] w-[115%] max-w-none select-none object-contain drop-shadow-[0_32px_34px_rgba(0,0,0,0.45)] transition-transform duration-75 ease-out"
              />
            ) : vehicle.type === 'car' ? (
              <Car
                style={{
                  transform: `translate3d(${heroTransform.x}px, ${heroTransform.y}px, 0) scale(${heroTransform.scale * 0.72})`,
                }}
                className="h-[78%] w-[78%] select-none text-white/75 drop-shadow-2xl"
                strokeWidth={0.85}
              />
            ) : (
              <Bike
                style={{
                  transform: `translate3d(${heroTransform.x}px, ${heroTransform.y}px, 0) scale(${heroTransform.scale * 0.72})`,
                }}
                className="h-[78%] w-[78%] select-none text-white/75 drop-shadow-2xl"
                strokeWidth={0.85}
              />
            )}
          </div>
        </div>

        {/* LAYER 3 (z-30): ANIMATED CONTROLS & STATUS PILL IN FRONT */}
        <div className="pointer-events-none relative z-30 flex h-full min-h-0 flex-col justify-between p-4 sm:p-6 lg:p-7">
          {/* Top-Right Desktop Controls */}
          <div className="garahe-hero-hud-enter flex justify-end">
            <div className="pointer-events-auto hidden shrink-0 items-center gap-2 lg:flex">
              {vehicles.length > 1 && (
                <select
                  aria-label="Select vehicle"
                  value={vehicle.id ?? ''}
                  onChange={(event) => onSelectVehicle(Number(event.target.value))}
                  className="min-h-10 max-w-36 rounded-full border border-white/25 bg-white/15 px-3 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-xl outline-none transition hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white"
                >
                  {vehicles.map((item) => (
                    <option key={item.id} value={item.id} className="text-[#252C29]">
                      {item.name}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={() => setIsRepositioning((prev) => !prev)}
                aria-label={isRepositioning ? 'Finish repositioning vehicle image' : 'Reposition vehicle image'}
                aria-pressed={isRepositioning}
                title="Move / reposition image"
                className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-xl transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isRepositioning
                    ? 'border-[#D8C393] bg-[#D8C393] text-[#183327]'
                    : 'border-white/25 bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {isRepositioning ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Move className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={openEditVehicle}
                aria-label="Edit vehicle details"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-xl transition hover:bg-white/25 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bottom Bar: Reposition Controls OR Status Pill */}
          {isRepositioning ? (
            <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D8C393]/40 bg-[#0F241B]/80 px-3 py-2 backdrop-blur-xl shadow-lg">
              <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#F2DCAA] sm:text-xs">
                <Move className="h-3.5 w-3.5" aria-hidden="true" />
                Drag image to move
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => adjustHeroScale(-0.12)}
                  aria-label="Zoom out vehicle image"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                >
                  <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => adjustHeroScale(0.12)}
                  aria-label="Zoom in vehicle image"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={resetHeroTransform}
                  aria-label="Reset vehicle image position"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsRepositioning(false)}
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-[#D8C393] px-3 text-[11px] font-bold text-[#183327] transition hover:brightness-105 active:scale-95"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="garahe-hero-hud-enter pointer-events-auto flex items-center justify-between gap-2">
              <div className="inline-flex min-w-0 items-center gap-2 rounded-2xl border border-white/20 bg-black/25 px-3 py-1.5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                <span
                  className="h-2 w-2 shrink-0 rounded-full shadow-[0_0_8px_currentColor]"
                  style={{ backgroundColor: maintenanceIndicator, color: maintenanceIndicator }}
                  aria-hidden="true"
                />
                <span className="truncate text-[10px] font-semibold text-white/95 sm:text-xs">
                  {maintenanceSummary}
                </span>
                {vehicle.plateNumber && (
                  <>
                    <span className="h-3 w-px bg-white/20" aria-hidden="true" />
                    <span className="tabular-nums text-[10px] font-bold tracking-wider text-white/80 sm:text-xs">
                      {vehicle.plateNumber}
                    </span>
                  </>
                )}
                {vehicle.colorName && (
                  <>
                    <span className="h-3 w-px bg-white/20" aria-hidden="true" />
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-white/85 sm:text-xs">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40"
                        style={{ backgroundColor: vehicle.colorHex ?? '#1E2220' }}
                        aria-hidden="true"
                      />
                      <span className="max-w-[90px] truncate">{vehicle.colorName}</span>
                    </span>
                  </>
                )}
              </div>

              {/* Mobile Move + Edit Controls */}
              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => setIsRepositioning(true)}
                  aria-label="Reposition vehicle image"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/25 text-white backdrop-blur-xl transition hover:bg-white/20 active:scale-95"
                >
                  <Move className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={openEditVehicle}
                  aria-label="Edit vehicle details"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/25 text-white backdrop-blur-xl transition hover:bg-white/20 active:scale-95"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        key={vehicle.id}
        className="relative z-10 isolate grid grid-cols-2 gap-2.5 sm:gap-3 lg:min-h-0 lg:min-w-0 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_minmax(0,1.18fr)_minmax(0,1.08fr)_minmax(0,0.68fr)] lg:gap-2.5"
        aria-label="Garage overview"
      >
        {/* 1. ODOMETER */}
        <button
          type="button"
          onClick={openOdometerDialog}
          style={{ animationDelay: '0ms' }}
          aria-label={`Update odometer reading, currently ${vehicle.currentOdometer.toLocaleString()} kilometers`}
          className="garahe-widget-enter group relative col-span-2 flex min-h-[124px] min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-[22px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#214535] to-[#173226] p-4 text-left text-white backdrop-blur-2xl shadow-[0_18px_38px_-20px_rgba(24,56,42,0.85),inset_0_1px_0_rgba(255,255,255,0.3)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2 lg:col-span-7 lg:min-h-0"
        >
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#D8C393]/15 blur-2xl transition-transform duration-500 group-hover:scale-125"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-white/80">
              <Gauge className="h-4 w-4 text-[#D8C393]" aria-hidden="true" />
              Odometer
            </span>
            <span className="inline-flex min-h-[28px] items-center gap-1 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white/95 backdrop-blur-md transition-colors group-hover:bg-white/20">
              Log reading
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>

          <div className="relative z-10 flex min-h-0 flex-1 flex-wrap items-center justify-between gap-3 sm:flex-nowrap sm:gap-4">
            <MechanicalOdometer value={vehicle.currentOdometer} ready={gaugesReady} />

            <div className="flex w-full items-center justify-between border-t border-white/15 pt-2 sm:w-auto sm:min-w-0 sm:flex-1 sm:flex-col sm:items-start sm:justify-center sm:gap-2 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 lg:pl-5">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/65">
                  Next milestone
                </p>
                <p className="mt-0.5 truncate tabular-nums text-sm font-extrabold text-white sm:text-base lg:text-lg">
                  {nextMaintenance?.health
                    ? `${nextMaintenance.health.nextDueOdo.toLocaleString()} km`
                    : isLoading
                      ? 'Loading…'
                      : 'No interval'}
                </p>
              </div>
              <div className="text-right sm:w-full sm:border-t sm:border-white/15 sm:pt-1.5 sm:text-left">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/65">
                  Updated
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#F2DCAA]">
                  {getLastUpdatedLabel(vehicle.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </button>

        {/* 2. QUICK ACTIONS */}
        <div
          style={{ animationDelay: '35ms' }}
          className="garahe-widget-enter relative order-2 col-span-2 flex min-h-[60px] min-w-0 items-center justify-between gap-2 overflow-hidden rounded-[22px] border border-white/80 bg-white/45 p-2 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_12px_32px_-14px_rgba(24,56,42,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] lg:order-9 lg:col-span-7 lg:min-h-0 lg:px-2.5"
        >
          <button
            type="button"
            onClick={openServiceDialog}
            aria-label="Log a service"
            className="group/btn flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-2xl border border-white/80 bg-white/75 px-2.5 text-[#244C3A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#244C3A] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] lg:h-full lg:min-h-0"
          >
            <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold sm:text-sm">Log Service</span>
          </button>

          <button
            type="button"
            onClick={openOdometerDialog}
            aria-label="Update odometer"
            className="group/btn flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-2xl border border-white/80 bg-white/75 px-2.5 text-[#244C3A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#244C3A] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] lg:h-full lg:min-h-0"
          >
            <Gauge className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold sm:text-sm">Odometer</span>
          </button>

          <button
            type="button"
            onClick={openEditVehicle}
            aria-label="Edit vehicle"
            className="group/btn flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-2xl border border-white/80 bg-white/75 px-2.5 text-[#244C3A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#244C3A] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] lg:h-full lg:min-h-0"
          >
            <Pencil className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold sm:text-sm">Edit Ride</span>
          </button>

          <Link
            to="/service"
            aria-label="View full service history"
            className="hidden h-full items-center justify-center rounded-2xl border border-white/80 bg-[#244C3A]/10 px-3.5 text-[#244C3A] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#244C3A] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] lg:flex"
          >
            <History className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        {/* 3. HEALTH */}
        <Link
          to="/maintenance"
          style={{ animationDelay: '70ms' }}
          className={`${glassCard} order-3 col-span-1 min-h-[144px] lg:order-2 lg:col-span-5 lg:min-h-0`}
        >
          <span className={widgetLabelClass}>
            <span className="truncate">Health</span>
            <Wrench className="h-4 w-4 shrink-0 text-[#244C3A]" aria-hidden="true" />
          </span>

          <div className="flex flex-1 flex-col items-center justify-center gap-2 sm:flex-row sm:justify-between sm:gap-3.5">
            <div
              className="relative flex h-16 w-16 shrink-0 items-center justify-center sm:h-[74px] sm:w-[74px]"
              role="progressbar"
              aria-label="Maintenance items on track"
              aria-valuenow={goodPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <svg className="h-full w-full -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={gaugeRadius}
                  fill="none"
                  stroke="rgba(36, 76, 58, 0.12)"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={gaugeRadius}
                  fill="none"
                  stroke={maintenanceIndicator}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={gaugeOffset}
                  className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </svg>
              <div className="absolute flex flex-col items-center leading-none">
                <span className="tabular-nums text-sm font-extrabold text-[#252C29] sm:text-base">
                  {goodPercent}%
                </span>
                <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-[#5F6C64]">
                  OK
                </span>
              </div>
            </div>

            <div className="w-full min-w-0 flex-1 text-center sm:text-left">
              <p className="truncate text-sm font-extrabold tracking-tight text-[#252C29] sm:text-base lg:text-lg">
                {maintenanceSummary}
              </p>
              <div className="mt-1 hidden space-y-1 text-xs font-semibold tabular-nums sm:block">
                {[
                  { label: 'On track', count: counts.good, color: '#268451' },
                  { label: 'Due soon', count: counts.due_soon, color: '#D99A32' },
                  { label: 'Overdue', count: counts.overdue, color: '#CC4B45' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[#4E5A53]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      {item.label}
                    </span>
                    <span className="font-bold text-[#252C29]">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Link>

        {/* 4. REGISTRATION */}
        <Link
          to="/registration"
          style={{ animationDelay: '105ms' }}
          className="garahe-widget-enter group relative order-4 col-span-1 flex min-h-[144px] min-w-0 flex-col overflow-hidden rounded-[22px] border border-white/80 bg-[#FBF4E6]/55 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_12px_32px_-14px_rgba(128,86,22,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#FBF4E6]/75 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#805616] lg:order-7 lg:col-span-3 lg:min-h-0"
        >
          <div className="flex items-center justify-between border-b border-[#D88A35]/15 bg-[#D88A35]/18 px-3.5 py-2">
            <span className="truncate text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#805616] sm:text-xs">
              {ltoSchedule ? ltoSchedule.month : 'Plate'}
            </span>
            <CalendarDays className="h-4 w-4 shrink-0 text-[#805616]" aria-hidden="true" />
          </div>

          <div className="flex flex-1 flex-col justify-between gap-2 p-3 sm:p-3.5">
            <div>
              <p className="tabular-nums text-base font-extrabold leading-tight tracking-tight text-[#252C29] sm:text-xl">
                {ltoSchedule
                  ? `Week ${ltoSchedule.weekNumber}`
                  : vehicle.plateNumber
                    ? 'Check plate'
                    : 'No plate'}
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold capitalize text-[#7B6443]">
                {ltoSchedule
                  ? ltoSchedule.status.replace('_', ' ')
                  : vehicle.plateNumber || 'Not set'}
              </p>
            </div>

            {ltoSchedule ? (
              <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((wk) => {
                  const isActiveWeek = ltoSchedule.weekNumber === wk;
                  return (
                    <span
                      key={wk}
                      className={`h-2 rounded-full transition-all duration-500 ${
                        isActiveWeek
                          ? 'bg-[#D88A35] shadow-[0_0_8px_rgba(216,138,53,0.45)]'
                          : 'bg-[#D88A35]/20'
                      }`}
                    />
                  );
                })}
              </div>
            ) : (
              <span className="inline-flex w-fit items-center gap-1 rounded-full border border-white/85 bg-white/65 px-2.5 py-1 text-[11px] font-bold text-[#805616] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-md">
                {vehicle.plateNumber ? 'Update' : '+ Add plate'}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            )}
          </div>
        </Link>

        {/* 5. NEXT SERVICE DUE */}
        <Link
          to="/maintenance"
          style={{ animationDelay: '140ms' }}
          className={`garahe-widget-enter group relative order-5 col-span-2 flex min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-[22px] border p-3.5 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_12px_32px_-14px_rgba(24,56,42,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] sm:p-4 lg:order-5 lg:col-span-5 lg:min-h-0 lg:gap-2 ${nextServiceGlass}`}
        >
          <div className="relative z-10 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#55635A] sm:text-xs">
                <Clock3 className="h-4 w-4 text-[#805616]" aria-hidden="true" />
                Next Service
              </p>
              <p className="mt-0.5 truncate text-lg font-extrabold tracking-tight text-[#252C29] sm:text-xl">
                {nextMaintenance?.guide?.name ??
                  (isLoading ? 'Checking…' : 'No service due')}
              </p>
            </div>
            <div className="shrink-0 rounded-xl border border-white/80 bg-white/60 px-2.5 py-1.5 text-right backdrop-blur-md">
              <p className="tabular-nums text-base font-extrabold leading-none text-[#252C29] sm:text-lg">
                {nextMaintenance?.health
                  ? nextMaintenance.health.nextDueOdo.toLocaleString()
                  : '—'}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase text-[#5F6C64]">
                km target
              </p>
            </div>
          </div>

          {nextMaintenance?.health && (
            <div className="relative z-10 grid grid-cols-2 gap-2">
              <div className="min-w-0 rounded-xl border border-white/80 bg-white/45 px-2.5 py-1.5 backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                  Estimated due
                </p>
                <p className="mt-0.5 truncate text-xs font-extrabold text-[#252C29] sm:text-sm">
                  {nextMaintenance.estimatedDateAvailable
                    ? nextMaintenance.health.estimatedDaysLeft <= 0
                      ? 'Overdue'
                      : `~${Math.ceil(nextMaintenance.health.estimatedDaysLeft / 7)} weeks`
                    : 'Date unavailable'}
                </p>
                <p className="truncate text-[10px] font-medium text-[#5F6C64]">
                  {nextMaintenance.estimatedDateAvailable
                    ? `Est. ${nextMaintenance.health.estimatedDueDate}`
                    : 'Set weekly distance'}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-white/80 bg-white/45 px-2.5 py-1.5 backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                  Last serviced
                </p>
                <p className="mt-0.5 truncate tabular-nums text-xs font-extrabold text-[#252C29] sm:text-sm">
                  At {nextMaintenance.tracked.lastServicedOdometer.toLocaleString()} km
                </p>
                <p className="truncate text-[10px] font-medium text-[#5F6C64]">
                  Last service reading
                </p>
              </div>
            </div>
          )}

          <div className="relative z-10 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate rounded-full border border-white/80 bg-white/65 px-2.5 py-0.5 font-semibold text-[#303936]">
                {nextMaintenance?.health
                  ? getStatusCopy(nextMaintenance)
                  : isLoading
                    ? 'Loading…'
                    : 'Add parts'}
              </span>
              {nextMaintenance?.health && (
                <span className="shrink-0 tabular-nums font-bold text-[#303936]">
                  {nextMaintenance.health.progressPercent}%
                </span>
              )}
            </div>
            {nextMaintenance?.health && (
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-white/70"
                role="progressbar"
                aria-label={`${nextMaintenance.guide?.name ?? 'Service'} interval progress`}
                aria-valuenow={nextMaintenance.health.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${nextServiceProgress}`}
                  style={{ width: `${animatedNextProgress}%` }}
                />
              </div>
            )}
          </div>
        </Link>

        {/* 6. INTERVAL PROGRESS */}
        <Link
          to="/maintenance"
          style={{ animationDelay: '175ms' }}
          className={`${glassCard} order-6 col-span-2 lg:order-4 lg:col-span-6`}
        >
          <span className={widgetLabelClass}>
            Interval Progress
            <BarChart3 className="h-4 w-4 shrink-0 text-[#244C3A]" aria-hidden="true" />
          </span>
          <ComponentWearGraph records={componentRecords} ready={gaugesReady} />
        </Link>

        {/* 7. LOGGED SPEND */}
        <Link
          to="/service"
          style={{ animationDelay: '210ms' }}
          className={`${glassCard} order-7 col-span-2 lg:order-3 lg:col-span-6`}
        >
          <span className={widgetLabelClass}>
            Logged Spend
            <Wallet className="h-4 w-4 shrink-0 text-[#244C3A]" aria-hidden="true" />
          </span>

          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate tabular-nums text-2xl font-extrabold tracking-tight text-[#252C29] lg:text-3xl">
              {formatPesos(totalLoggedSpend)}
            </p>
            <span className="shrink-0 rounded-full bg-[#244C3A]/10 px-2.5 py-0.5 tabular-nums text-xs font-bold text-[#244C3A]">
              {serviceLogs.length} {serviceLogs.length === 1 ? 'log' : 'logs'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="min-w-0 rounded-xl border border-white/80 bg-white/45 px-3 py-2 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                This month
              </p>
              <p className="mt-0.5 truncate tabular-nums text-sm font-extrabold text-[#244C3A]">
                {formatPesos(thisMonthSpend)}
              </p>
            </div>
            <div className="min-w-0 rounded-xl border border-white/80 bg-white/45 px-3 py-2 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                Avg / service
              </p>
              <p className="mt-0.5 truncate tabular-nums text-sm font-extrabold text-[#244C3A]">
                {formatPesos(averageServiceSpend)}
              </p>
            </div>
          </div>

          <ServiceSparkline logs={serviceLogs} />
        </Link>

        {/* 8. RECENT LOG */}
        <Link
          to="/service"
          style={{ animationDelay: '245ms' }}
          className={`${glassCard} order-8 col-span-1 min-h-[112px] lg:order-6 lg:col-span-4 lg:min-h-0`}
        >
          <span className={widgetLabelClass}>
            <span className="truncate">Recent Log</span>
            <Activity className="h-4 w-4 shrink-0 text-[#244C3A]" aria-hidden="true" />
          </span>

          <div className="my-auto flex min-w-0 items-center gap-2.5">
            <div className="flex flex-col items-center self-stretch py-1" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#244C3A] bg-white" />
              <span className="mt-1 w-0.5 flex-1 rounded-full bg-[#244C3A]/20" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-[#252C29] sm:text-base lg:text-lg">
                {isLoading
                  ? 'Loading…'
                  : latestService
                    ? latestServiceComponent?.guide?.name ?? 'Service logged'
                    : 'No logs yet'}
              </p>
              <p className="mt-0.5 truncate tabular-nums text-xs font-medium text-[#5F6C64]">
                {latestService
                  ? `${formatDate(latestService.date)} · ${latestService.odometerAtService.toLocaleString()} km`
                  : 'Tap to record'}
              </p>
            </div>
          </div>
        </Link>

        {/* 9. EST. DISTANCE */}
        <Link
          to="/settings"
          style={{ animationDelay: '280ms' }}
          className="garahe-widget-enter group relative order-9 col-span-1 flex min-h-[112px] min-w-0 flex-col justify-between overflow-hidden rounded-[22px] border border-white/80 bg-[#E6EFE8]/50 p-3 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_12px_32px_-14px_rgba(24,56,42,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E6EFE8]/70 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] lg:order-8 lg:col-span-5 lg:min-h-0 lg:flex-row lg:items-center lg:px-4"
        >
          <div className="min-w-0">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#55635A] sm:text-xs">
              <Route className="h-4 w-4 shrink-0 text-[#244C3A]" aria-hidden="true" />
              <span className="truncate">Est. Distance</span>
            </span>
            <p className="mt-1 truncate tabular-nums text-base font-extrabold text-[#252C29] sm:text-xl">
              {vehicle.weeklyDistanceKm > 0
                ? `${vehicle.weeklyDistanceKm.toLocaleString()} km`
                : 'Not set'}
              <span className="ml-1 text-xs font-semibold text-[#5F6C64]">/ wk</span>
            </p>
          </div>

          {monthlyProjectedKm > 0 && (
            <div className="hidden shrink-0 rounded-xl border border-white/80 bg-white/65 px-3 py-1.5 text-right lg:block">
              <p className="tabular-nums text-sm font-extrabold text-[#244C3A]">
                ~{monthlyProjectedKm.toLocaleString()} km
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6C64]">
                Est. / month
              </p>
            </div>
          )}
        </Link>
      </section>
    </div>
  );
}