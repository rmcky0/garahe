import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bike,
  CalendarCheck2,
  CalendarRange,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Hash,
  ImagePlus,
  Palette,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { createVehicleWithComponents } from '../../data/local/garageRepository';
import { PARTS_CATALOG } from '../../shared/data/partsCatalog';
import TireIcon from '../../shared/components/brand/TireIcon';
import {
  MANUFACTURERS_BY_CATEGORY,
  VEHICLE_CATALOG,
  VEHICLE_TYPES,
} from '../../shared/data/vehicleModels';
import { getLtoSchedule } from '../../domain/vehicle/calculations';
import { getModelColorVariants, type VehicleColorVariant } from '../../domain/vehicle/models';

interface OnboardingFormProps {
  onComplete: () => void;
  onBackToLanding?: () => void;
}

type ColorOrigin = 'original' | 'modified';

const COLOR_SWATCHES = [
  { name: 'Matte Black', hex: '#1E2220' },
  { name: 'Pearl White', hex: '#F3F4F0' },
  { name: 'Gunmetal Gray', hex: '#525A57' },
  { name: 'Metallic Silver', hex: '#B9C0BC' },
  { name: 'Racing Blue', hex: '#1E54A8' },
  { name: 'Crimson Red', hex: '#B92D27' },
  { name: 'Forest Green', hex: '#244C3A' },
  { name: 'Sunset Orange', hex: '#D96B27' },
  { name: 'Speed Yellow', hex: '#E5B822' },
  { name: 'Champagne Gold', hex: '#C6A972' },
] as const;

const glassCardClass =
  'border border-white/80 bg-white/52 backdrop-blur-2xl backdrop-saturate-[170%] shadow-[0_20px_50px_-24px_rgba(24,48,36,0.22),inset_0_1px_1px_rgba(255,255,255,0.95)]';

const glassInputClass =
  'min-h-12 w-full rounded-2xl border border-white/85 bg-white/70 px-3.5 py-3 text-sm font-semibold text-[#252C29] shadow-[inset_0_1px_2px_rgba(24,48,36,0.04)] backdrop-blur-md outline-none transition placeholder:font-normal placeholder:text-[#869089] focus:border-[#244C3A] focus:bg-white focus:ring-2 focus:ring-[#244C3A]/15';

/** Resizes uploaded vehicle photos offline while keeping PNG/WebP transparency */
async function readAndResizeVehiclePhoto(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const maxEdge = 1000;
    const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is not available in this browser.');

    ctx.drawImage(img, 0, 0, width, height);
    const hasAlpha = file.type === 'image/png' || file.type === 'image/webp';
    return canvas.toDataURL(hasAlpha ? 'image/webp' : 'image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 180;
}

export function OnboardingForm({ onComplete, onBackToLanding }: OnboardingFormProps) {
  const initialModel = VEHICLE_CATALOG.find((m) => m.id === 'yamaha-aerox');
    const initialVariant = getModelColorVariants(initialModel)[0];

  const [step, setStep] = useState<1 | 2>(1);

  // Step 1: Vehicle Identity, Color & Photo
  const [vehicleTypeId, setVehicleTypeId] = useState<string>('scooter');
  const [manufacturer, setManufacturer] = useState<string>('Yamaha');
  const [selectedModelId, setSelectedModelId] = useState<string>('yamaha-aerox');
  const [modelVersion, setModelVersion] = useState('');
  const [customModelName, setCustomModelName] = useState('');

  const [colorOrigin, setColorOrigin] = useState<ColorOrigin>('original');
  const [colorHex, setColorHex] = useState<string>(
    initialVariant?.hex ?? COLOR_SWATCHES[0].hex
  );
  const [colorName, setColorName] = useState<string>(
    initialVariant?.name ?? COLOR_SWATCHES[0].name
  );
  const [selectedVariantImageUrl, setSelectedVariantImageUrl] = useState<string | null>(
    initialVariant?.imageUrl ?? null
  );
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  // Step 2: Mileage & Plate
  const [currentOdometer, setCurrentOdometer] = useState('');
  const [weeklyDistanceKm, setWeeklyDistanceKm] = useState('120');
  const [plateNumber, setPlateNumber] = useState('');

  // UI feedback
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDraggingModel, setIsDraggingModel] = useState(false);
  const dragStartXRef = useRef<number | null>(null);
  const suppressDragClickRef = useRef(false);
  const photoInputRef = useRef<HTMLInputElement>(null);


  const selectedTypeObj = useMemo(
    () => VEHICLE_TYPES.find((t) => t.id === vehicleTypeId) ?? VEHICLE_TYPES[0],
    [vehicleTypeId]
  );

  const baseCategory: 'motorcycle' | 'car' =
    selectedTypeObj.group === 'Two-Wheelers & Three-Wheelers' ? 'motorcycle' : 'car';

  const manufacturers = MANUFACTURERS_BY_CATEGORY[baseCategory];

  const groupedVehicleTypes = useMemo(() => {
    const groups: Record<string, typeof VEHICLE_TYPES> = {};
    const availableTypes = VEHICLE_TYPES.filter((item) =>
      baseCategory === 'motorcycle'
        ? item.group === 'Two-Wheelers & Three-Wheelers'
        : item.group !== 'Two-Wheelers & Three-Wheelers'
    );
    for (const item of availableTypes) {
      if (!groups[item.group]) groups[item.group] = [];
      groups[item.group].push(item);
    }
    return groups;
  }, [baseCategory]);

  const filteredModels = useMemo(() => {
    return VEHICLE_CATALOG.filter(
      (m) => m.manufacturer === manufacturer && m.vehicleTypeId === vehicleTypeId
    );
  }, [manufacturer, vehicleTypeId]);

  const activeModelIndex =
    selectedModelId === 'custom'
      ? filteredModels.length
      : Math.max(0, filteredModels.findIndex((model) => model.id === selectedModelId));
  const activeModel = filteredModels[activeModelIndex];
  const carouselItemCount = filteredModels.length + 1;
  const visibleCarouselItems = [0, -1, 1, -2, 2]
    .map((offset) => ({
      offset,
      index: (activeModelIndex + offset + carouselItemCount) % carouselItemCount,
    }))
    .filter(
      ({ index }, position, items) =>
        items.findIndex((item) => item.index === index) === position
    );

  const chosenModel = useMemo(
    () => VEHICLE_CATALOG.find((m) => m.id === selectedModelId),
    [selectedModelId]
  );

  const modelColorVariants: VehicleColorVariant[] = useMemo(
  () =>
    selectedModelId === 'custom'
      ? []
      : getModelColorVariants(chosenModel, modelVersion || undefined),
  [selectedModelId, chosenModel, modelVersion]
);

  // Priority: user-uploaded photo > chosen stock color variant photo > default catalog image
  const resolvedImageUrl =
    uploadedImageUrl ??
    selectedVariantImageUrl ??
    (selectedModelId === 'custom' ? undefined : chosenModel?.imageUrl);

  const resolvedModelName =
    selectedModelId === 'custom' || !chosenModel
      ? customModelName.trim()
      : chosenModel.name;

  const resolvedColorName = colorName.trim() || 'Custom Color';

  const liveSchedulePreview = useMemo(() => getLtoSchedule(plateNumber), [plateNumber]);

  const defaultPartCount = useMemo(
    () => PARTS_CATALOG.filter((p) => p.vehicleType === baseCategory).length,
    [baseCategory]
  );

  const syncColorVariantForModel = (modelId: string, version = '') => {
  setPhotoError(null);
  if (modelId === 'custom') {
    setSelectedVariantImageUrl(null);
    return;
  }
  const nextModel = VEHICLE_CATALOG.find((m) => m.id === modelId);
  const firstVariant = getModelColorVariants(nextModel, version || undefined)[0];
  if (firstVariant) {
    setSelectedVariantImageUrl(firstVariant.imageUrl);
    if (!uploadedImageUrl && colorOrigin === 'original') {
      setColorHex(firstVariant.hex);
      setColorName(firstVariant.name);
    }
  } else {
    setSelectedVariantImageUrl(null);
  }
};

const handleModelVersionChange = (nextVersion: string) => {
  setModelVersion(nextVersion);
  setPhotoError(null);
  if (!chosenModel || selectedModelId === 'custom') return;

  const nextVariants = getModelColorVariants(chosenModel, nextVersion || undefined);
  if (nextVariants.length === 0) {
    setSelectedVariantImageUrl(null);
    return;
  }

  // Keep the current color if it's also offered on the newly selected version
  const matching = nextVariants.find(
    (v) =>
      v.imageUrl === selectedVariantImageUrl ||
      v.name.toLowerCase() === colorName.trim().toLowerCase()
  );
  const target = matching ?? nextVariants[0];

  setSelectedVariantImageUrl(target.imageUrl);
  if (!uploadedImageUrl && colorOrigin === 'original') {
    setColorHex(target.hex);
    setColorName(target.name);
  }
};

  const handleSelectColorVariant = (variant: VehicleColorVariant) => {
    setColorOrigin('original');
    setColorHex(variant.hex);
    setColorName(variant.name);
    setSelectedVariantImageUrl(variant.imageUrl);
    setUploadedImageUrl(null);
    setPhotoError(null);
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a PNG, JPG, or WebP image.');
      return;
    }

    setPhotoError(null);
    setIsProcessingPhoto(true);
    try {
      const dataUrl = await readAndResizeVehiclePhoto(file);
      setUploadedImageUrl(dataUrl);
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'Could not load that image.');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleCategoryQuickSwitch = (category: 'motorcycle' | 'car') => {
    const defaultTypeId = category === 'motorcycle' ? 'scooter' : 'sedan';
    handleVehicleTypeChange(defaultTypeId);
  };

  const handleVehicleTypeChange = (newTypeId: string) => {
    setErrorMsg(null);
    setVehicleTypeId(newTypeId);
    const nextTypeObj = VEHICLE_TYPES.find((t) => t.id === newTypeId) ?? VEHICLE_TYPES[0];
    const nextCategory: 'motorcycle' | 'car' =
      nextTypeObj.group === 'Two-Wheelers & Three-Wheelers' ? 'motorcycle' : 'car';

    const nextManufacturers = MANUFACTURERS_BY_CATEGORY[nextCategory];
    const nextMfg = nextManufacturers.includes(manufacturer)
      ? manufacturer
      : nextManufacturers[0];

    setManufacturer(nextMfg);

    const firstModel = VEHICLE_CATALOG.find(
      (m) => m.manufacturer === nextMfg && m.vehicleTypeId === newTypeId
    );
    const nextModelId = firstModel ? firstModel.id : 'custom';

    setSelectedModelId(nextModelId);
    setModelVersion('');
    setCustomModelName('');
    setUploadedImageUrl(null);
    syncColorVariantForModel(nextModelId);
  };

  const handleManufacturerChange = (newManufacturer: string) => {
    setErrorMsg(null);
    setManufacturer(newManufacturer);
    const firstModel = VEHICLE_CATALOG.find(
      (m) => m.manufacturer === newManufacturer && m.vehicleTypeId === vehicleTypeId
    );
    const nextModelId = firstModel ? firstModel.id : 'custom';

    setSelectedModelId(nextModelId);
    setModelVersion('');
    setCustomModelName('');
    setUploadedImageUrl(null);
    syncColorVariantForModel(nextModelId);
  };

  const selectModelAt = (index: number) => {
    const nextModelId = index === filteredModels.length ? 'custom' : filteredModels[index].id;
    setSelectedModelId(nextModelId);
    setModelVersion('');
    setErrorMsg(null);
    setUploadedImageUrl(null);
    syncColorVariantForModel(nextModelId);
  };

  const navigateModels = (direction: -1 | 1) => {
    selectModelAt((activeModelIndex + direction + carouselItemCount) % carouselItemCount);
  };

  const handleModelCardClick = (index: number) => {
    if (suppressDragClickRef.current) {
      suppressDragClickRef.current = false;
      return;
    }
    selectModelAt(index);
  };

  const handleModelPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressDragClickRef.current = false;
    dragStartXRef.current = event.clientX;
    setIsDraggingModel(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleModelPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartXRef.current === null) return;
    setDragOffsetX(Math.max(-160, Math.min(160, event.clientX - dragStartXRef.current)));
  };

  const finishModelDrag = (distance: number) => {
    dragStartXRef.current = null;
    setDragOffsetX(0);
    setIsDraggingModel(false);
    if (Math.abs(distance) >= 56) {
      suppressDragClickRef.current = true;
      navigateModels(distance < 0 ? 1 : -1);
    }
  };

  const handleModelPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartXRef.current === null) return;
    finishModelDrag(event.clientX - dragStartXRef.current);
  };

  const handleModelPointerCancel = () => {
    dragStartXRef.current = null;
    setDragOffsetX(0);
    setIsDraggingModel(false);
  };

  const handleModelKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      navigateModels(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      navigateModels(1);
    }
  };

  const handleNextStep = () => {
    if (!resolvedModelName) {
      setErrorMsg('Please select a model or enter your custom vehicle model name.');
      return;
    }
    setErrorMsg(null);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!resolvedModelName) {
      setErrorMsg('Please enter a model name for your vehicle.');
      return;
    }

    if (
      currentOdometer.trim() === '' ||
      Number.isNaN(Number(currentOdometer)) ||
      Number(currentOdometer) < 0
    ) {
      setErrorMsg('Enter your current odometer reading in kilometers (0 or higher).');
      return;
    }

    const odo = Math.round(Number(currentOdometer));
    const weekly = Number(weeklyDistanceKm);
    if (Number.isNaN(weekly) || weekly <= 0) {
      setErrorMsg('Enter an estimated weekly distance greater than 0 km.');
      return;
    }

    setIsSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      const defaultParts = PARTS_CATALOG.filter((part) => part.vehicleType === baseCategory);
      await createVehicleWithComponents(
        {
          name: resolvedModelName,
          modelVersion: modelVersion || undefined,
          manufacturer,
          imageUrl: resolvedImageUrl,
          vehicleTypeId,
          type: baseCategory,
          colorName: resolvedColorName,
          colorHex,
          colorOrigin,
          currentOdometer: odo,
          weeklyDistanceKm: Math.round(weekly),
          plateNumber: plateNumber.trim().toUpperCase(),
          updatedAt: today,
        },
        defaultParts.map((part) => ({
          guideId: part.id,
          customIntervalKm: part.defaultIntervalKm,
          lastServicedOdometer: odo,
          lastServicedDate: today,
        }))
      );

      onComplete();
    } catch {
      setErrorMsg(
        'Could not save your vehicle locally. Please check browser storage permissions and try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="garahe-page-background relative isolate min-h-screen px-4 py-5 text-[#252C29] sm:px-6 sm:py-8 lg:px-10">
      {/* Global Fixed Blurred Mesh Gradient */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="garahe-ambient-blob absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-[#244C3A]/18 blur-[95px] sm:h-[36rem] sm:w-[36rem]" />
        <div
          className="garahe-ambient-blob absolute -right-20 top-[14%] h-[26rem] w-[26rem] rounded-full bg-[#D88A35]/18 blur-[100px] sm:h-[34rem] sm:w-[34rem]"
          style={{ animationDelay: '-5s' }}
        />
        <div
          className="garahe-ambient-blob absolute -bottom-24 left-[32%] h-[26rem] w-[26rem] rounded-full bg-[#268451]/15 blur-[95px] sm:h-[32rem] sm:w-[32rem]"
          style={{ animationDelay: '-9s' }}
        />
      </div>

      <div className="mx-auto w-full max-w-6xl">
        {/* Top Bar */}
        <header className="mb-5 flex items-center justify-between sm:mb-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-[#244C3A] text-white shadow-[0_10px_24px_-10px_rgba(24,56,42,0.75)]">
              <TireIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-tight tracking-tight text-[#252C29]">
                Garahe
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#5F6C64]">
                A little care goes a long way.
              </p>
            </div>
          </div>

          {onBackToLanding ? (
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/80 bg-white/55 px-3.5 text-xs font-bold text-[#303936] shadow-xs backdrop-blur-xl transition hover:bg-white/85 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
            >
              <ArrowLeft className="h-4 w-4 text-[#244C3A]" aria-hidden="true" />
              Back to intro
            </button>
          ) : (
            <div className="hidden items-center gap-2 rounded-full border border-white/80 bg-white/55 px-3.5 py-2 text-xs font-semibold text-[#4E5A53] backdrop-blur-xl sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#268451]" />
              Stored offline on this device
            </div>
          )}
        </header>

        {/* Split-Screen Onboarding Layout */}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(320px,0.88fr)_minmax(0,1.12fr)] lg:gap-7">
          {/* LEFT STICKY HERO PREVIEW (Desktop) */}
          <aside className="garahe-widget-enter relative hidden min-h-[660px] overflow-hidden rounded-[30px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] p-7 text-white shadow-[0_26px_64px_-32px_rgba(16,42,30,0.82),inset_0_1px_0_rgba(255,255,255,0.28)] lg:sticky lg:top-6 lg:flex lg:flex-col">
            <div
              className="garahe-hero-spotlight pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at 80% 22%, ${colorHex}45, transparent 52%), radial-gradient(circle at 18% 86%, rgba(216,138,53,0.24), transparent 48%)`,
              }}
              aria-hidden="true"
            />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D8C393]" />
                Your digital garage
              </span>

              <h2 className="garahe-sport-title mt-4 text-5xl font-black uppercase italic leading-[0.88] tracking-[-0.03em] text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.28)]">
                {resolvedModelName || 'Your Ride'}
              </h2>
              <p className="mt-2 text-xs font-semibold text-white/75">
                {manufacturer} · {selectedTypeObj.label}
                {modelVersion && ` · ${modelVersion}`}
              </p>
            </div>

            {/* Frosted Vehicle Showcase Card (Swaps live with colorVariants & uploaded photo) */}
            <div className="relative z-10 mt-6 overflow-hidden rounded-[24px] border border-white/20 bg-white/12 p-2.5 shadow-lg backdrop-blur-xl">
              <div className="relative overflow-hidden rounded-2xl bg-[#F4F6F2]/92">
                {resolvedImageUrl ? (
                  <img
                    src={resolvedImageUrl}
                    alt=""
                    className="aspect-[16/10] w-full object-contain p-2 drop-shadow-[0_14px_18px_rgba(0,0,0,0.2)] transition-all duration-300"
                  />
                ) : (
                  <div className="flex aspect-[16/10] items-center justify-center text-[#244C3A]">
                    {baseCategory === 'motorcycle' ? (
                      <Bike className="h-16 w-16" aria-hidden="true" />
                    ) : (
                      <Car className="h-16 w-16" aria-hidden="true" />
                    )}
                  </div>
                )}

                {/* Color & Paint Origin Badge */}
                <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/88 px-2.5 py-1 text-[11px] font-bold text-[#252C29] shadow-sm backdrop-blur-md">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20 shadow-xs"
                    style={{ backgroundColor: colorHex }}
                    aria-hidden="true"
                  />
                  <span className="max-w-[130px] truncate">{resolvedColorName}</span>
                  <span className="rounded-full bg-[#244C3A]/10 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#244C3A]">
                    {colorOrigin === 'original' ? 'Stock' : 'Mod'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 px-2.5 pb-1 pt-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-white">
                    {resolvedModelName || 'Your next vehicle'}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-white/70">
                    {uploadedImageUrl
                      ? 'Custom photo uploaded'
                      : colorOrigin === 'original'
                        ? 'Original factory color'
                        : 'Modified / custom paint'}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F2DCAA]">
                  {uploadedImageUrl ? 'Custom Photo' : selectedModelId === 'custom' ? 'Custom' : 'Selected'}
                </span>
              </div>
            </div>

            {/* Bottom Offline & Schedule Stats */}
            <div className="relative z-10 mt-auto grid grid-cols-2 gap-3 pt-6">
              <div className="rounded-2xl border border-white/18 bg-white/10 p-4 backdrop-blur-md">
                <p className="tabular-nums text-2xl font-extrabold text-[#F2DCAA]">
                  {defaultPartCount}
                </p>
                <p className="mt-0.5 text-xs font-medium text-white/75">care checks ready</p>
              </div>
              <div className="rounded-2xl border border-white/18 bg-white/10 p-4 backdrop-blur-md">
                <p className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                  <Check className="h-4 w-4 text-[#6FD199]" aria-hidden="true" />
                  100% Offline
                </p>
                <p className="mt-0.5 text-xs leading-snug text-white/75">
                  Saved privately on this device.
                </p>
              </div>
            </div>
          </aside>

          {/* RIGHT FROSTED GLASS SETUP CARD */}
          <section
            style={{ animationDelay: '55ms' }}
            className={`${glassCardClass} garahe-widget-enter overflow-hidden rounded-[26px] sm:rounded-[30px]`}
          >
            {/* Progress Header */}
            <div className="border-b border-[#244C3A]/10 px-5 pb-5 pt-5 sm:px-8 sm:pb-6 sm:pt-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
                    Vehicle setup
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-[#252C29]">
                    {step === 1 ? 'Identity & color' : 'Mileage & plate'}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-white/85 bg-white/75 px-3 py-1.5 tabular-nums text-xs font-extrabold text-[#244C3A] shadow-xs">
                  0{step} <span className="mx-0.5 text-[#8A948D]">/</span> 02
                </span>
              </div>

              <div
                className="mt-4 h-2 overflow-hidden rounded-full bg-[#244C3A]/10"
                role="progressbar"
                aria-label="Vehicle setup progress"
                aria-valuemin={1}
                aria-valuemax={2}
                aria-valuenow={step}
              >
                <div
                  className="h-full rounded-full bg-[#244C3A] transition-[width] duration-300 ease-out motion-reduce:transition-none"
                  style={{ width: step === 1 ? '50%' : '100%' }}
                />
              </div>

              <div className="mt-2 flex justify-between text-xs font-semibold text-[#5F6C64]">
                <span className={step === 1 ? 'font-bold text-[#244C3A]' : ''}>
                  1. Vehicle &amp; paint
                </span>
                <span className={step === 2 ? 'font-bold text-[#244C3A]' : ''}>
                  2. Mileage &amp; plate
                </span>
              </div>
            </div>

            <div className="px-5 py-6 sm:px-8 sm:py-7">
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[#CC4B45]/25 bg-[#FCE5E2]/85 px-4 py-3 text-sm font-semibold text-[#A83C37] backdrop-blur-md"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {step === 1 ? (
                <div className="space-y-6">
                  <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#252C29] sm:text-[28px]">
                      What do you drive?
                    </h1>
                    <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#5F6C64]">
                      Pick your ride and color so we can prepare a maintenance schedule that fits.
                    </p>
                  </div>

                  {/* Vehicle Group Toggle */}
                  <fieldset>
                    <legend className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#4E5A53]">
                      Vehicle group
                    </legend>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleCategoryQuickSwitch('motorcycle')}
                        aria-pressed={baseCategory === 'motorcycle'}
                        className={`flex min-h-[68px] items-center gap-3 rounded-2xl border px-3.5 text-left text-sm font-bold backdrop-blur-md transition active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
                          baseCategory === 'motorcycle'
                            ? 'border-[#244C3A] bg-[#244C3A]/10 text-[#244C3A] shadow-xs'
                            : 'border-white/85 bg-white/60 text-[#4E5A53] hover:bg-white/85'
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                            baseCategory === 'motorcycle'
                              ? 'bg-[#244C3A] text-white'
                              : 'bg-white/80 text-[#526057]'
                          }`}
                        >
                          <Bike className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block">Motorcycle</span>
                          <span className="mt-0.5 block text-xs font-medium text-[#5F6C64]">
                            Scooter &amp; more
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCategoryQuickSwitch('car')}
                        aria-pressed={baseCategory === 'car'}
                        className={`flex min-h-[68px] items-center gap-3 rounded-2xl border px-3.5 text-left text-sm font-bold backdrop-blur-md transition active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
                          baseCategory === 'car'
                            ? 'border-[#244C3A] bg-[#244C3A]/10 text-[#244C3A] shadow-xs'
                            : 'border-white/85 bg-white/60 text-[#4E5A53] hover:bg-white/85'
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                            baseCategory === 'car'
                              ? 'bg-[#244C3A] text-white'
                              : 'bg-white/80 text-[#526057]'
                          }`}
                        >
                          <Car className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block">Car &amp; utility</span>
                          <span className="mt-0.5 block text-xs font-medium text-[#5F6C64]">
                            Family &amp; work
                          </span>
                        </span>
                      </button>
                    </div>
                  </fieldset>

                  {/* Type & Manufacturer Selects */}
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="vehicle-type"
                        className="mb-1.5 block text-xs font-bold text-[#3D4942]"
                      >
                        Vehicle type
                      </label>
                      <div className="relative">
                        <select
                          id="vehicle-type"
                          value={vehicleTypeId}
                          onChange={(e) => handleVehicleTypeChange(e.target.value)}
                          className={`${glassInputClass} appearance-none pr-10`}
                        >
                          {Object.entries(groupedVehicleTypes).map(([groupLabel, options]) => (
                            <optgroup key={groupLabel} label={groupLabel}>
                              {options.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6C64]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="manufacturer"
                        className="mb-1.5 block text-xs font-bold text-[#3D4942]"
                      >
                        Manufacturer
                      </label>
                      <div className="relative">
                        <select
                          id="manufacturer"
                          value={manufacturer}
                          onChange={(e) => handleManufacturerChange(e.target.value)}
                          className={`${glassInputClass} appearance-none pr-10`}
                        >
                          {manufacturers.map((mfg) => (
                            <option key={mfg} value={mfg}>
                              {mfg}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6C64]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Interactive Model Carousel (Live-swaps active image with colorVariants / upload) */}
                  <div>
                    <div className="mb-3 flex items-end justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-extrabold text-[#252C29]">Choose your model</h2>
                        <p className="mt-0.5 text-xs font-medium text-[#5F6C64]">
                          {manufacturer} models
                        </p>
                      </div>
                      {filteredModels.length > 0 && (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => navigateModels(-1)}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/85 bg-white/70 text-[#303936] shadow-xs transition hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                            aria-label="Previous model"
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateModels(1)}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/85 bg-white/70 text-[#303936] shadow-xs transition hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                            aria-label="Next model"
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>

                    {filteredModels.length === 0 && (
                      <p className="mb-3 rounded-2xl border border-white/80 bg-white/60 px-3.5 py-3 text-xs font-medium text-[#526057]">
                        No saved models for this type yet. Enter yours below.
                      </p>
                    )}

                    <div
                      role="group"
                      aria-label="Vehicle model carousel"
                      className="relative mx-auto mt-2 aspect-[1.68/1] w-full max-w-[500px]"
                    >
                      {visibleCarouselItems.map(({ offset, index }) => {
                        const model = filteredModels[index];
                        const isActive = offset === 0;
                        const isCustom = index === filteredModels.length;
                        const cardImageUrl = isActive
                          ? resolvedImageUrl
                          : model?.imageUrl;

                        const position =
                          offset === 0
                            ? { left: 50, top: 3, width: 68, scale: 1, zIndex: 5 }
                            : offset === -1
                              ? { left: 21, top: 12, width: 62, scale: 0.88, zIndex: 4 }
                              : offset === 1
                                ? { left: 79, top: 12, width: 62, scale: 0.88, zIndex: 4 }
                                : offset === -2
                                  ? { left: 6, top: 20, width: 55, scale: 0.76, zIndex: 3 }
                                  : { left: 94, top: 20, width: 55, scale: 0.76, zIndex: 3 };

                        return (
                          <button
                            key={model?.id ?? 'custom'}
                            type="button"
                            aria-label={
                              isCustom
                                ? 'Choose a custom vehicle model'
                                : `Choose ${model.name}, ${model.subtitle}`
                            }
                            aria-pressed={isActive}
                            onPointerDown={handleModelPointerDown}
                            onPointerMove={handleModelPointerMove}
                            onPointerUp={handleModelPointerUp}
                            onPointerCancel={handleModelPointerCancel}
                            onClick={() => handleModelCardClick(index)}
                            onKeyDown={handleModelKeyDown}
                            className={`absolute aspect-[4/3] overflow-hidden rounded-2xl border bg-white/85 text-left backdrop-blur-xl outline-none transition-all duration-300 ease-out motion-reduce:transition-none ${
                              isActive
                                ? 'border-[#244C3A] shadow-[0_16px_34px_-16px_rgba(24,56,42,0.55)] focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2'
                                : 'border-white/80 opacity-75 grayscale-[0.75] shadow-md hover:opacity-95 focus-visible:ring-2 focus-visible:ring-[#244C3A]'
                            } ${isDraggingModel && isActive ? 'cursor-grabbing' : 'cursor-grab'}`}
                            style={{
                              left: `calc(${position.left}% + ${isActive ? dragOffsetX : 0}px)`,
                              top: `${position.top}%`,
                              width: `${position.width}%`,
                              zIndex: position.zIndex,
                              transform: `translateX(-50%) scale(${position.scale}) rotate(${isActive ? dragOffsetX * 0.025 : 0}deg)`,
                              transition: isDraggingModel && isActive ? 'none' : undefined,
                            }}
                          >
                            {cardImageUrl ? (
                              <img
                                src={cardImageUrl}
                                alt=""
                                draggable={false}
                                className="h-full w-full select-none object-contain p-1.5"
                              />
                            ) : (
                              <span className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F5F7F3] to-[#E8ECE7] text-[#244C3A]">
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-3xl font-light shadow-sm">
                                  +
                                </span>
                                <span className="text-xs font-bold">Add your model</span>
                              </span>
                            )}
                            <span
                              className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#13241C]/90 via-[#13241C]/50 to-transparent px-3 pb-3 pt-10 text-white sm:px-4 sm:pb-3.5 ${
                                isActive ? '' : 'opacity-0'
                              }`}
                            >
                              <span className="block truncate text-sm font-extrabold tracking-tight sm:text-base">
                                {model?.name ?? (customModelName.trim() || 'Other model')}
                                {isActive && modelVersion && ` · ${modelVersion}`}
                              </span>
                              {model && (
                                <span className="mt-0.5 block truncate text-[11px] font-medium text-white/80">
                                  {isActive ? `${model.subtitle} · ${resolvedColorName}` : model.subtitle}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex flex-col items-center gap-2">
                      <div
                        className="flex min-h-8 items-center justify-center gap-2"
                        role="group"
                        aria-label="Choose a model"
                      >
                        {Array.from({ length: carouselItemCount }, (_, index) => (
                          <button
                            key={filteredModels[index]?.id ?? 'custom'}
                            type="button"
                            onClick={() => selectModelAt(index)}
                            aria-label={`Go to ${filteredModels[index]?.name ?? 'Other model'}`}
                            aria-pressed={index === activeModelIndex}
                            className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2 ${
                              index === activeModelIndex
                                ? 'w-7 bg-[#244C3A]'
                                : 'w-2.5 bg-[#244C3A]/25 hover:bg-[#244C3A]/50'
                            }`}
                          />
                        ))}
                      </div>
                      <p aria-live="polite" className="text-center text-xs font-semibold text-[#5F6C64]">
                        {activeModel?.name ?? 'Other model'}
                        {modelVersion && ` · ${modelVersion}`}
                        <span className="mx-1.5 opacity-50">·</span>
                        <span className="tabular-nums">
                          {activeModelIndex + 1} of {carouselItemCount}
                        </span>
                      </p>
                    </div>

                    {selectedModelId === 'custom' && (
                      <div className="mt-4">
                        <label
                          htmlFor="custom-model"
                          className="mb-1.5 block text-xs font-bold text-[#3D4942]"
                        >
                          Model name
                        </label>
                        <input
                          id="custom-model"
                          type="text"
                          placeholder={`e.g. ${manufacturer !== 'Other' ? manufacturer : 'vehicle'} model`}
                          value={customModelName}
                          onChange={(e) => setCustomModelName(e.target.value)}
                          className={glassInputClass}
                        />
                      </div>
                    )}

                    {chosenModel?.versions && selectedModelId !== 'custom' && (
                      <div className="mt-4">
                        <label
                          htmlFor="model-version"
                          className="mb-1.5 block text-xs font-bold text-[#3D4942]"
                        >
                          Model version{' '}
                          <span className="font-medium text-[#747D77]">· optional</span>
                        </label>
                        <div className="relative">
                          <select
                            id="model-version"
                            value={modelVersion}
                            onChange={(e) => handleModelVersionChange(e.target.value)}
                            className={`${glassInputClass} appearance-none pr-10`}
                            >
                            <option value="">Select a version (optional)</option>
                            {chosenModel.versions.map((version) => (
                              <option key={version} value={version}>
                                {version}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6C64]"
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* COMPACT VEHICLE COLOR & PHOTO */}
                  <div className="space-y-3 rounded-2xl border border-white/85 bg-white/55 p-3.5 backdrop-blur-md">
                    {/* Single Compact Header: Label + Original/Modified + Photo Upload */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#3D4942]">
                        <Palette className="h-3.5 w-3.5 text-[#244C3A]" aria-hidden="true" />
                        <span>Color</span>
                        <span className="font-medium text-[#747D77]">· {resolvedColorName}</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {/* Original / Modified Toggle */}
                        <div
                          className="inline-flex rounded-xl border border-white/85 bg-[#E8ECE7]/75 p-0.5"
                          role="group"
                          aria-label="Paint finish type"
                        >
                          <button
                            type="button"
                            aria-pressed={colorOrigin === 'original'}
                            onClick={() => {
                              setColorOrigin('original');
                              if (modelColorVariants.length > 0 && !uploadedImageUrl) {
                                const match =
                                  modelColorVariants.find(
                                    (v) => v.imageUrl === selectedVariantImageUrl
                                  ) ?? modelColorVariants[0];
                                setColorHex(match.hex);
                                setColorName(match.name);
                                setSelectedVariantImageUrl(match.imageUrl);
                              }
                            }}
                            className={`min-h-7 rounded-lg px-2.5 text-[11px] font-bold transition ${
                              colorOrigin === 'original'
                                ? 'bg-white text-[#244C3A] shadow-xs'
                                : 'text-[#5F6C64] hover:text-[#252C29]'
                            }`}
                          >
                            Original
                          </button>
                          <button
                            type="button"
                            aria-pressed={colorOrigin === 'modified'}
                            onClick={() => setColorOrigin('modified')}
                            className={`inline-flex min-h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition ${
                              colorOrigin === 'modified'
                                ? 'bg-[#244C3A] text-white shadow-xs'
                                : 'text-[#5F6C64] hover:text-[#252C29]'
                            }`}
                          >
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            Modified
                          </button>
                        </div>

                        {/* Compact Photo Upload Button */}
                        <button
                          type="button"
                          disabled={isProcessingPhoto}
                          onClick={() => photoInputRef.current?.click()}
                          title={uploadedImageUrl ? 'Change custom photo' : 'Upload your vehicle photo'}
                          className="inline-flex min-h-8 items-center gap-1 rounded-xl border border-white/90 bg-white/85 px-2.5 text-[11px] font-bold text-[#244C3A] shadow-xs transition hover:bg-[#244C3A] hover:text-white active:scale-95 disabled:opacity-50"
                        >
                          <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">
                            {isProcessingPhoto ? 'Loading…' : uploadedImageUrl ? 'Photo' : 'Upload'}
                          </span>
                        </button>

                        {uploadedImageUrl && (
                          <button
                            type="button"
                            onClick={() => setUploadedImageUrl(null)}
                            aria-label="Revert to default vehicle image"
                            title="Revert to stock photo"
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/90 bg-white/80 text-[#5F6C64] transition hover:bg-white hover:text-[#252C29] active:scale-95"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* MODE A: Original + Factory Colorways Available -> Single Compact Swatch Row */}
                    {colorOrigin === 'original' && modelColorVariants.length > 0 ? (
                      <div className="space-y-1.5">
                        {chosenModel?.colorVariantsByVersion && !modelVersion && (
                          <p className="text-[11px] font-medium text-[#747D77]">
                            Select a version above to narrow down factory colors.
                          </p>
                        )}
                        <div className="flex gap-1.5 overflow-x-auto pb-1">
                          {modelColorVariants.map((variant) => {
                            const isSelected =
                              !uploadedImageUrl &&
                              selectedVariantImageUrl === variant.imageUrl;
                            return (
                              <button
                                key={`${variant.name}-${variant.imageUrl}`}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => handleSelectColorVariant(variant)}
                                className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition active:scale-95 ${
                                  isSelected
                                    ? 'border-[#244C3A] bg-[#244C3A] text-white shadow-xs'
                                    : 'border-white/90 bg-white/80 text-[#303936] hover:bg-white'
                                }`}
                              >
                                <span
                                  className="h-3 w-3 shrink-0 rounded-full border border-black/20"
                                  style={{ backgroundColor: variant.hex }}
                                  aria-hidden="true"
                                />
                                <span>{variant.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      /* MODE B: Modified OR No Factory Colorways -> Compact Dots + Name Input */
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {COLOR_SWATCHES.map((swatch) => {
                            const selected =
                              colorHex.toLowerCase() === swatch.hex.toLowerCase();
                            return (
                              <button
                                key={swatch.name}
                                type="button"
                                title={swatch.name}
                                aria-label={`Select ${swatch.name}`}
                                aria-pressed={selected}
                                onClick={() => {
                                  setColorHex(swatch.hex);
                                  setColorName(swatch.name);
                                }}
                                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
                                  selected
                                    ? 'scale-105 border-[#244C3A] ring-2 ring-[#244C3A]/25'
                                    : 'border-white shadow-xs'
                                }`}
                                style={{ backgroundColor: swatch.hex }}
                              >
                                {selected && (
                                  <Check
                                    className={`h-3.5 w-3.5 ${
                                      isLightHex(swatch.hex) ? 'text-[#181C1A]' : 'text-white'
                                    }`}
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            );
                          })}

                          <label
                            title="Pick a custom color"
                            className="flex h-7 cursor-pointer items-center gap-1 rounded-full border border-white/90 bg-white/80 px-2 text-[11px] font-bold text-[#303936] shadow-xs transition hover:bg-white"
                          >
                            <input
                              type="color"
                              value={colorHex}
                              onChange={(e) => {
                                setColorHex(e.target.value);
                                if (COLOR_SWATCHES.some((s) => s.name === colorName)) {
                                  setColorName('');
                                }
                              }}
                              aria-label="Pick custom vehicle color"
                              className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                            />
                            <span>Custom</span>
                          </label>
                        </div>

                        <input
                          type="text"
                          value={colorName}
                          onChange={(e) => setColorName(e.target.value)}
                          placeholder={
                            colorOrigin === 'original'
                              ? 'Color name (e.g. Matte Black)'
                              : 'Custom paint / wrap (e.g. Nardo Gray Wrap)'
                          }
                          maxLength={40}
                          aria-label="Vehicle color name"
                          className="min-h-10 w-full rounded-xl border border-white/85 bg-white/75 px-3 text-xs font-semibold text-[#252C29] placeholder:font-normal placeholder:text-[#869089] outline-none transition focus:border-[#244C3A] focus:bg-white"
                        />
                      </div>
                    )}

                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                      aria-label="Upload a photo of your vehicle"
                    />
                    {photoError && (
                      <p role="alert" className="text-xs font-semibold text-[#A53F39]">
                        {photoError}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="garahe-primary-button flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#244C3A] px-4 py-3 text-sm font-bold text-white shadow-[0_14px_28px_-14px_rgba(24,56,42,0.75)] transition hover:bg-[#1D3E2F] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2 motion-reduce:transform-none"
                  >
                    <span>Continue to mileage</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Chosen Ride Summary Pill */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/85 bg-white/65 p-3.5 backdrop-blur-md">
                    <div className="flex min-w-0 items-center gap-3">
                      {resolvedImageUrl ? (
                        <img
                          src={resolvedImageUrl}
                          alt=""
                          className="h-14 w-[76px] shrink-0 rounded-xl border border-white/85 bg-white object-contain p-1"
                        />
                      ) : (
                        <span className="flex h-14 w-[76px] shrink-0 items-center justify-center rounded-xl border border-white/85 bg-white text-[#244C3A]">
                          {baseCategory === 'motorcycle' ? (
                            <Bike className="h-6 w-6" aria-hidden="true" />
                          ) : (
                            <Car className="h-6 w-6" aria-hidden="true" />
                          )}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#5F6C64]">
                          {manufacturer} · {selectedTypeObj.label}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-extrabold text-[#252C29]">
                          {resolvedModelName}
                          {modelVersion && ` · ${modelVersion}`}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#4E5A53]">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                            style={{ backgroundColor: colorHex }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{resolvedColorName}</span>
                          <span className="rounded-full bg-[#244C3A]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#244C3A]">
                            {colorOrigin === 'original' ? 'Original' : 'Modified'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setStep(1);
                      }}
                      className="flex min-h-10 shrink-0 items-center rounded-xl border border-white/85 bg-white/75 px-3 text-xs font-bold text-[#244C3A] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                    >
                      Edit
                    </button>
                  </div>

                  <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-[#252C29] sm:text-[28px]">
                      Start with the basics
                    </h1>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5F6C64]">
                      We’ll use your mileage to time {defaultPartCount} maintenance reminders.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="current-odometer"
                        className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#3D4942]"
                      >
                        <Gauge className="h-4 w-4 text-[#244C3A]" aria-hidden="true" />
                        Current odometer
                      </label>
                      <div className="relative">
                        <input
                          id="current-odometer"
                          type="number"
                          inputMode="numeric"
                          min="0"
                          required
                          placeholder="e.g. 12,450"
                          value={currentOdometer}
                          onChange={(e) => setCurrentOdometer(e.target.value)}
                          className={`${glassInputClass} pr-12 tabular-nums`}
                        />
                        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#5F6C64]">
                          km
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#5F6C64]">
                        Check the number on your dashboard.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="weekly-distance"
                        className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#3D4942]"
                      >
                        <CalendarRange className="h-4 w-4 text-[#D88A35]" aria-hidden="true" />
                        Typical weekly distance
                      </label>
                      <div className="relative">
                        <input
                          id="weekly-distance"
                          type="number"
                          inputMode="numeric"
                          min="1"
                          required
                          placeholder="e.g. 120"
                          value={weeklyDistanceKm}
                          onChange={(e) => setWeeklyDistanceKm(e.target.value)}
                          className={`${glassInputClass} pr-12 tabular-nums`}
                        />
                        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#5F6C64]">
                          km
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#5F6C64]">
                        Helps estimate upcoming due dates.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="plate-number"
                      className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#3D4942]"
                    >
                      <Hash className="h-4 w-4 text-[#244C3A]" aria-hidden="true" />
                      Plate number{' '}
                      <span className="font-medium text-[#747D77]">· optional</span>
                    </label>
                    <input
                      id="plate-number"
                      type="text"
                      placeholder="e.g. ABC 1234"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      className={`${glassInputClass} uppercase tabular-nums placeholder:normal-case`}
                    />
                    <p className="mt-1.5 text-xs text-[#5F6C64]">
                      Add it to estimate your annual renewal window.
                    </p>

                    {plateNumber.trim() && !liveSchedulePreview && (
                      <p role="status" className="mt-2 text-xs font-medium text-[#8A5E26]">
                        Enter a complete plate number with at least three ending digits to preview
                        the renewal window.
                      </p>
                    )}

                    {liveSchedulePreview && (
                      <div
                        role="status"
                        className="mt-3 flex items-center gap-3 rounded-2xl border border-[#268451]/25 bg-[#E6EFE8]/80 px-4 py-3 text-sm text-[#252C29] backdrop-blur-md"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#268451] shadow-xs">
                          <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                            Estimated renewal window
                          </span>
                          <strong className="mt-0.5 block font-extrabold text-[#244C3A]">
                            {liveSchedulePreview.month} · {liveSchedulePreview.week}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 border-t border-[#244C3A]/10 pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setStep(1);
                      }}
                      className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/85 bg-white/75 px-4 text-sm font-bold text-[#4E5A53] transition hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Back
                    </button>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="garahe-primary-button flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#244C3A] px-4 py-3 text-sm font-bold text-white shadow-[0_14px_28px_-14px_rgba(24,56,42,0.75)] transition hover:bg-[#1D3E2F] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transform-none"
                    >
                      <span>{isSaving ? 'Setting up your garage…' : 'Set up my garage'}</span>
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>
        </div>

        <p className="mt-6 text-center text-xs font-medium text-[#5F6C64]">
          Your vehicle details stay private on this device. No account needed.
        </p>
      </div>
    </main>
  );
}