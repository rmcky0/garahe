import { useRef, useState, type ChangeEvent } from 'react';
import {
  Bike,
  Car,
  Check,
  ImagePlus,
  Palette,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AppDialog,
  DialogError,
  Field,
  SubmitButton,
} from '../../../shared/components/garage/ui';
import type { ComponentRecord } from '../../../domain/vehicle/types';
import type { DashboardActions } from '../hooks/useDashboardActions';
import { formatKilometers } from '../../../domain/vehicle/utils';
import type { UserVehicle } from '../../../domain/vehicle/models';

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

const glassSelectClass =
  'min-h-12 w-full rounded-2xl border border-white/85 bg-white/75 px-4 text-sm font-medium text-[#252C29] shadow-[inset_0_1px_2px_rgba(24,48,36,0.04)] backdrop-blur-md outline-none transition focus:border-[#244C3A] focus:bg-white focus:ring-2 focus:ring-[#244C3A]/15';

/** Resizes uploaded photos offline while keeping PNG/WebP transparency intact */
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

type DialogActions = Pick<
  DashboardActions,
  | 'modal'
  | 'actionError'
  | 'odometerInput'
  | 'setOdometerInput'
  | 'serviceComponentId'
  | 'setServiceComponentId'
  | 'serviceOdometer'
  | 'setServiceOdometer'
  | 'serviceDate'
  | 'setServiceDate'
  | 'serviceCost'
  | 'setServiceCost'
  | 'serviceNotes'
  | 'setServiceNotes'
  | 'editedName'
  | 'setEditedName'
  | 'editedPlate'
  | 'setEditedPlate'
  | 'editedWeeklyDistance'
  | 'setEditedWeeklyDistance'
  | 'editedColorName'
  | 'setEditedColorName'
  | 'editedColorHex'
  | 'setEditedColorHex'
  | 'editedColorOrigin'
  | 'setEditedColorOrigin'
  | 'editedImageUrl'
  | 'setEditedImageUrl'
  | 'closeDialog'
  | 'saveOdometer'
  | 'saveServiceLog'
  | 'saveVehicleDetails'
>;

export default function GarageDialogs({
  vehicle,
  componentRecords,
  actions,
}: {
  vehicle: UserVehicle;
  componentRecords: ComponentRecord[];
  actions: DialogActions;
}) {
  const {
    modal,
    actionError,
    odometerInput,
    setOdometerInput,
    serviceComponentId,
    setServiceComponentId,
    serviceOdometer,
    setServiceOdometer,
    serviceDate,
    setServiceDate,
    serviceCost,
    setServiceCost,
    serviceNotes,
    setServiceNotes,
    editedName,
    setEditedName,
    editedPlate,
    setEditedPlate,
    editedWeeklyDistance,
    setEditedWeeklyDistance,
    editedColorName,
    setEditedColorName,
    editedColorHex,
    setEditedColorHex,
    editedColorOrigin,
    setEditedColorOrigin,
    editedImageUrl,
    setEditedImageUrl,
    closeDialog,
    saveOdometer,
    saveServiceLog,
    saveVehicleDetails,
  } = actions;

  const photoInputRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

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
      setEditedImageUrl(dataUrl);
    } catch (error) {
      setPhotoError(
        error instanceof Error ? error.message : 'Could not load that image.'
      );
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  return (
    <>
      {/* 1. UPDATE ODOMETER DIALOG */}
      {modal === 'odometer' && (
        <AppDialog
          title="Update odometer"
          description="Enter the new reading shown on your vehicle. The reading can only move forward."
          onClose={closeDialog}
        >
          <form onSubmit={saveOdometer} className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl border border-white/85 bg-white/60 px-4 py-3 text-xs font-semibold text-[#4E5A53] backdrop-blur-md">
              <span>Current reading</span>
              <strong className="tabular-nums text-sm font-extrabold text-[#244C3A]">
                {formatKilometers(vehicle.currentOdometer)}
              </strong>
            </div>
            <Field
              label="New odometer (km)"
              value={odometerInput}
              onChange={setOdometerInput}
              type="number"
              min={vehicle.currentOdometer + 1}
              step={1}
              inputMode="numeric"
            />
            <DialogError message={actionError} />
            <SubmitButton>Save odometer</SubmitButton>
          </form>
        </AppDialog>
      )}

      {/* 2. LOG A SERVICE DIALOG */}
      {modal === 'service' && (
        <AppDialog
          title="Log a service"
          description="Keep the service date and mileage with the component history."
          onClose={closeDialog}
        >
          <form onSubmit={saveServiceLog} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-xs font-bold text-[#3D4942]">
                Maintenance item
              </span>
              <select
                value={serviceComponentId}
                onChange={(event) =>
                  setServiceComponentId(event.target.value ? Number(event.target.value) : '')
                }
                required
                className={glassSelectClass}
              >
                <option value="">Choose an item</option>
                {componentRecords
                  .filter((record) => record.tracked.id !== undefined)
                  .map((record) => (
                    <option key={record.tracked.id} value={record.tracked.id}>
                      {record.guide?.name ?? record.tracked.guideId}
                    </option>
                  ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Service date"
                value={serviceDate}
                onChange={setServiceDate}
                type="date"
              />
              <Field
                label="Odometer (km)"
                value={serviceOdometer}
                onChange={setServiceOdometer}
                type="number"
                min={0}
                max={vehicle.currentOdometer}
                step={1}
                inputMode="numeric"
              />
            </div>

            <Field
              label="Cost (PHP, optional)"
              value={serviceCost}
              onChange={setServiceCost}
              type="number"
              min={0}
              step={0.01}
              inputMode="decimal"
              required={false}
            />

            <label className="block">
              <span className="mb-2 block text-xs font-bold text-[#3D4942]">
                Notes (optional)
              </span>
              <textarea
                value={serviceNotes}
                onChange={(event) => setServiceNotes(event.target.value)}
                rows={3}
                maxLength={500}
                className="w-full resize-y rounded-2xl border border-white/85 bg-white/75 px-4 py-3 text-sm font-medium text-[#252C29] shadow-[inset_0_1px_2px_rgba(24,48,36,0.04)] backdrop-blur-md outline-none transition placeholder:text-[#8E9891] focus:border-[#244C3A] focus:bg-white focus:ring-2 focus:ring-[#244C3A]/15"
                placeholder="What was checked or replaced?"
              />
            </label>

            <DialogError message={actionError} />
            <SubmitButton
              disabled={componentRecords.every((record) => record.tracked.id === undefined)}
            >
              Save service record
            </SubmitButton>
          </form>
        </AppDialog>
      )}

      {/* 3. EDIT VEHICLE DETAILS DIALOG (With Color & Photo Upload) */}
      {modal === 'edit-vehicle' && (
        <AppDialog
          title="Edit vehicle details"
          description="Update your ride’s name, color, photo, plate number, or weekly distance."
          onClose={closeDialog}
        >
          <form onSubmit={saveVehicleDetails} className="space-y-4">
            {/* Vehicle Photo Preview & Uploader */}
            <div className="rounded-2xl border border-white/85 bg-white/55 p-3.5 backdrop-blur-md">
              <div className="flex items-center gap-3.5">
                <div
                  className="relative flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/80 bg-[#1E3F30] p-1.5 shadow-inner"
                  style={{
                    backgroundImage: `radial-gradient(circle at 75% 25%, ${editedColorHex}55, transparent 65%)`,
                  }}
                >
                  {editedImageUrl ? (
                    <img
                      src={editedImageUrl}
                      alt=""
                      className="h-full w-full object-contain drop-shadow-md"
                    />
                  ) : vehicle.type === 'car' ? (
                    <Car className="h-9 w-9 text-white/75" aria-hidden="true" />
                  ) : (
                    <Bike className="h-9 w-9 text-white/75" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div>
                    <p className="text-xs font-bold text-[#252C29]">Vehicle photo</p>
                    <p className="text-[11px] leading-snug text-[#5F6C64]">
                      Upload a photo matching your color or custom build (PNG cutouts work best).
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isProcessingPhoto}
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#244C3A] px-3 text-xs font-bold text-white transition hover:bg-[#1B3C2D] active:scale-95 disabled:opacity-50"
                    >
                      <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      {isProcessingPhoto ? 'Processing…' : 'Upload photo'}
                    </button>

                    {editedImageUrl && editedImageUrl !== vehicle.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setEditedImageUrl(vehicle.imageUrl ?? '')}
                        className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-white/85 bg-white/75 px-2.5 text-xs font-semibold text-[#4E5A53] transition hover:bg-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Revert
                      </button>
                    )}

                    {editedImageUrl && (
                      <button
                        type="button"
                        onClick={() => setEditedImageUrl('')}
                        aria-label="Remove custom photo"
                        className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-[#CC4B45]/25 bg-[#FCE5E2]/65 px-2.5 text-xs font-semibold text-[#A53F39] transition hover:bg-[#FCE5E2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                className="sr-only"
                aria-label="Upload vehicle photo"
              />
              {photoError && (
                <p role="alert" className="mt-2.5 text-xs font-semibold text-[#A53F39]">
                  {photoError}
                </p>
              )}
            </div>

            <Field
              label="Vehicle name"
              value={editedName}
              onChange={setEditedName}
              maxLength={50}
            />

            {/* Color & Paint Origin Picker */}
            <div className="space-y-3 rounded-2xl border border-white/85 bg-white/55 p-3.5 backdrop-blur-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#3D4942]">
                  <Palette className="h-4 w-4 text-[#244C3A]" aria-hidden="true" />
                  Vehicle color
                </span>

                <div
                  className="inline-flex rounded-xl border border-white/85 bg-[#E8ECE7]/75 p-0.5"
                  role="group"
                  aria-label="Paint finish type"
                >
                  <button
                    type="button"
                    aria-pressed={editedColorOrigin === 'original'}
                    onClick={() => setEditedColorOrigin('original')}
                    className={`min-h-8 rounded-lg px-2.5 text-xs font-bold transition ${
                      editedColorOrigin === 'original'
                        ? 'bg-white text-[#244C3A] shadow-xs'
                        : 'text-[#5F6C64] hover:text-[#252C29]'
                    }`}
                  >
                    Original
                  </button>
                  <button
                    type="button"
                    aria-pressed={editedColorOrigin === 'modified'}
                    onClick={() => setEditedColorOrigin('modified')}
                    className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition ${
                      editedColorOrigin === 'modified'
                        ? 'bg-[#244C3A] text-white shadow-xs'
                        : 'text-[#5F6C64] hover:text-[#252C29]'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Modified
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {COLOR_SWATCHES.map((swatch) => {
                  const selected =
                    editedColorHex.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      title={swatch.name}
                      aria-label={`Select ${swatch.name}`}
                      aria-pressed={selected}
                      onClick={() => {
                        setEditedColorHex(swatch.hex);
                        setEditedColorName(swatch.name);
                      }}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition hover:scale-110 active:scale-95 ${
                        selected
                          ? 'scale-105 border-[#244C3A] ring-2 ring-[#244C3A]/25'
                          : 'border-white shadow-xs'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {selected && (
                        <Check
                          className={`h-3.5 w-3.5 ${
                            swatch.hex === '#F3F4F0' ||
                            swatch.hex === '#B9C0BC' ||
                            swatch.hex === '#E5B822'
                              ? 'text-[#181C1A]'
                              : 'text-white'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}

                <label
                  title="Pick a custom color"
                  className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/90 bg-white/80 px-2.5 text-xs font-bold text-[#303936] shadow-xs hover:bg-white"
                >
                  <input
                    type="color"
                    value={editedColorHex}
                    onChange={(e) => setEditedColorHex(e.target.value)}
                    aria-label="Pick custom vehicle color"
                    className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                  <span>Custom</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className="h-9 w-9 shrink-0 rounded-xl border border-black/15 shadow-inner"
                  style={{ backgroundColor: editedColorHex }}
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={editedColorName}
                  onChange={(e) => setEditedColorName(e.target.value)}
                  placeholder={
                    editedColorOrigin === 'original'
                      ? 'e.g. Matte Black, Cyber City'
                      : 'e.g. Nardo Gray Wrap, Candy Red'
                  }
                  maxLength={40}
                  aria-label="Vehicle color name"
                  className="min-h-10 w-full rounded-xl border border-white/85 bg-white/75 px-3 text-xs font-semibold text-[#252C29] placeholder:font-normal placeholder:text-[#8E9891] outline-none transition focus:border-[#244C3A] focus:bg-white sm:text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Plate number (optional)"
                value={editedPlate}
                onChange={setEditedPlate}
                required={false}
                placeholder="e.g. ABC 1234"
              />
              <Field
                label="Weekly distance (km)"
                value={editedWeeklyDistance}
                onChange={setEditedWeeklyDistance}
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
              />
            </div>

            <DialogError message={actionError} />
            <SubmitButton>Save vehicle details</SubmitButton>
          </form>
        </AppDialog>
      )}
    </>
  );
}