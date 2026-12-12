import {
  Check,
  Database,
  Download,
  Gauge,
  HardDrive,
  Info,
  Pencil,
  RotateCcw,
  Route,
  ShieldAlert,
  Tag,
  TriangleAlert,
  Upload,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import packageInfo from '../../../../package.json';
import type { UserVehicle } from '../../../domain/vehicle/models';
import { getGarageRecordCounts } from '../../../data/local/garageRepository';
import { useLocalQuery } from '../../../data/local/useLocalQuery';
import {
  createGarageBackup,
  parseGarageBackupJson,
  replaceGarageData,
  type GaraheBackup,
} from '../../../data/local/services/garageBackup';
import { AppDialog, DialogError } from '../../../shared/components/garage/ui';
import { formatKilometers } from '../../../domain/vehicle/utils';

type Feedback = { kind: 'success' | 'error'; message: string };

export interface SettingsTabProps {
  vehicle: UserVehicle;
  vehicleTypeLabel: string;
  openEditDialog: () => void;
  openOdometerDialog: () => void;
  resetGarage: () => Promise<void>;
}

const glassSurface =
  'border border-white/80 bg-white/48 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]';

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function SettingsTab({
  vehicle,
  vehicleTypeLabel,
  openEditDialog,
  openOdometerDialog,
  resetGarage,
}: SettingsTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [backupToRestore, setBackupToRestore] = useState<GaraheBackup | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const dataCounts = useLocalQuery(getGarageRecordCounts, []);

  const exportBackup = async () => {
    setFeedback(null);
    setIsExporting(true);
    try {
      const backup = await createGarageBackup();
      const content = JSON.stringify(backup, null, 2);
      const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `garahe-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      const totalRecords =
        backup.data.vehicles.length +
        backup.data.trackedComponents.length +
        backup.data.serviceLogs.length;
      setFeedback({
        kind: 'success',
        message: totalRecords
          ? 'Your Garahe backup has been downloaded.'
          : 'An empty Garahe backup has been downloaded.',
      });
    } catch (error) {
      setFeedback({
        kind: 'error',
        message: `Could not export your garage data. ${getErrorMessage(error, 'Please try again.')}`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const selectBackupFile = () => {
    setFeedback(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    fileInputRef.current?.click();
  };

  const handleBackupFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setFeedback(null);
    setRestoreError(null);
    try {
      const backup = parseGarageBackupJson(await file.text());
      setBackupToRestore(backup);
    } catch (error) {
      setFeedback({
        kind: 'error',
        message: getErrorMessage(error, 'Could not read this backup file.'),
      });
    } finally {
      input.value = '';
    }
  };

  const restoreBackup = async () => {
    if (!backupToRestore) return;
    setRestoreError(null);
    setIsRestoring(true);
    try {
      await replaceGarageData(backupToRestore);
      setBackupToRestore(null);
      setFeedback({ kind: 'success', message: 'Your Garahe backup has been restored.' });
    } catch (error) {
      setRestoreError(
        `Could not restore this backup. ${getErrorMessage(error, 'Your saved data was not replaced.')}`
      );
    } finally {
      setIsRestoring(false);
    }
  };

  const closeRestoreDialog = () => {
    if (isRestoring) return;
    setBackupToRestore(null);
    setRestoreError(null);
  };

  const confirmReset = async () => {
    setResetError(null);
    setIsResetting(true);
    try {
      await resetGarage();
      setResetDialogOpen(false);
    } catch (error) {
      setResetError(
        `Could not reset the garage. ${getErrorMessage(error, 'Your saved records were not confirmed as deleted.')}`
      );
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-24 lg:grid lg:grid-cols-[minmax(330px,385px)_minmax(0,1fr)] lg:items-start lg:gap-5 lg:pb-6 xl:grid-cols-[minmax(350px,410px)_minmax(0,1fr)]">
      {/* 1. LEFT STICKY HERO: ACTIVE VEHICLE PROFILE */}
      <aside className="garahe-widget-enter relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] p-5 text-white shadow-[0_24px_56px_-28px_rgba(16,42,30,0.82),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-6 lg:sticky lg:top-6 lg:min-h-[540px]">
        <div
          className="garahe-hero-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(168,207,178,0.3),transparent_52%),radial-gradient(circle_at_15%_88%,rgba(216,138,53,0.24),transparent_48%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-5">
          {/* Header */}
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D8C393]" aria-hidden="true" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/90">
                Active vehicle profile
              </span>
            </div>

            <h2 className="mt-2.5 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
              {vehicle.name}
              {vehicle.modelVersion && (
                <span className="ml-2 text-base font-bold text-[#F2DCAA]">
                  {vehicle.modelVersion}
                </span>
              )}
            </h2>
            <p className="mt-1 text-xs font-medium text-white/75">
              {vehicle.manufacturer ? `${vehicle.manufacturer} · ` : ''}
              {vehicleTypeLabel}
            </p>
          </div>

          {/* Primary Odometer Card */}
          <div className="rounded-2xl border border-white/18 bg-black/20 p-4 backdrop-blur-md">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/65">
              <Gauge className="h-3.5 w-3.5 text-[#D8C393]" aria-hidden="true" />
              Current odometer
            </p>
            <p className="mt-1.5 tabular-nums text-3xl font-extrabold tracking-tight text-white">
              {formatKilometers(vehicle.currentOdometer)}
            </p>
          </div>

          {/* Saved Details Grid */}
          <dl className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-white/18 bg-white/10 px-3.5 py-3 backdrop-blur-md">
              <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/65">
                <Tag className="h-3 w-3 text-[#D8C393]" aria-hidden="true" />
                Plate number
              </dt>
              <dd className="mt-1 truncate tabular-nums text-sm font-extrabold text-white">
                {vehicle.plateNumber || 'Not added'}
              </dd>
            </div>

            <div className="rounded-2xl border border-white/18 bg-white/10 px-3.5 py-3 backdrop-blur-md">
              <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/65">
                <Route className="h-3 w-3 text-[#D8C393]" aria-hidden="true" />
                Weekly pace
              </dt>
              <dd className="mt-1 truncate tabular-nums text-sm font-extrabold text-[#F2DCAA]">
                {vehicle.weeklyDistanceKm.toLocaleString()} km
              </dd>
            </div>
          </dl>
        </div>

        {/* Pinned Profile Actions */}
        <div className="relative z-10 mt-6 grid gap-2 pt-2 sm:grid-cols-2 lg:grid-cols-1">
          <button
            type="button"
            onClick={openEditDialog}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white px-4 text-sm font-extrabold text-[#244C3A] shadow-md transition hover:bg-[#F2F6F3] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit vehicle details
          </button>

          <button
            type="button"
            onClick={openOdometerDialog}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/12 px-4 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Gauge className="h-4 w-4 text-[#F2DCAA]" aria-hidden="true" />
            Update odometer
          </button>
        </div>
      </aside>

      {/* 2. RIGHT COLUMN: LOCAL BACKUP VAULT + PREFERENCES + DANGER ZONE */}
      <div className="min-w-0 space-y-4">
        {/* Local Data & Backup Vault */}
        <section
          style={{ animationDelay: '55ms' }}
          className={`${glassSurface} garahe-widget-enter rounded-[26px] p-5 sm:p-6`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/85 bg-white/75 text-[#244C3A] shadow-xs backdrop-blur-md">
                <Database className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5F6C64]">
                  Offline-first storage
                </p>
                <h3 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#252C29]">
                  Backup &amp; restore
                </h3>
              </div>
            </div>

            <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#268451]/20 bg-[#268451]/12 px-3 py-1 text-[11px] font-bold text-[#1D6A40] sm:inline-flex">
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              Stored locally
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#4E5A53]">
            Your vehicles, maintenance schedules, registration checklist, and service history stay
            on this device. Export a portable JSON backup before switching browsers or clearing
            site data.
          </p>

          {/* 3-Stat Storage Counter */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              ['Vehicles', dataCounts?.vehicles],
              ['Tracked parts', dataCounts?.trackedComponents],
              ['Service logs', dataCounts?.serviceLogs],
            ].map(([label, value]) => (
              <div
                key={label}
                className="min-w-0 rounded-2xl border border-white/85 bg-white/60 px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md"
              >
                <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                  {label}
                </p>
                <p className="mt-1 tabular-nums text-2xl font-extrabold text-[#252C29]">
                  {value ?? '—'}
                </p>
              </div>
            ))}
          </div>

          {/* Export / Restore Buttons */}
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={exportBackup}
              disabled={isExporting}
              className="garahe-primary-button inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#244C3A] px-4 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgba(24,56,42,0.7)] transition hover:bg-[#1B3C2D] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {isExporting ? 'Preparing backup…' : 'Export backup'}
            </button>

            <button
              type="button"
              onClick={selectBackupFile}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/90 bg-white/75 px-4 text-sm font-bold text-[#244C3A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md transition hover:bg-white active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Restore backup
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleBackupFile}
            className="sr-only"
            aria-label="Choose a Garahe JSON backup file"
          />

          {feedback && (
            <p
              role={feedback.kind === 'error' ? 'alert' : 'status'}
              className={`mt-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold leading-relaxed backdrop-blur-md ${
                feedback.kind === 'error'
                  ? 'border-[#CC4B45]/25 bg-[#FCE5E2]/80 text-[#963D37]'
                  : 'border-[#268451]/25 bg-[#E6EFE8]/85 text-[#1D6A40]'
              }`}
            >
              {feedback.kind === 'success' ? (
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </p>
          )}
        </section>

        {/* Preferences & About Row */}
        <div
          style={{ animationDelay: '110ms' }}
          className="garahe-widget-enter grid gap-4 sm:grid-cols-2"
        >
          <section className={`${glassSurface} rounded-[24px] p-5`}>
            <div className="flex items-center gap-2 text-[#244C3A]">
              <Gauge className="h-4 w-4" aria-hidden="true" />
              <p className="text-[11px] font-bold uppercase tracking-[0.12em]">
                App preferences
              </p>
            </div>
            <h3 className="mt-1.5 text-base font-extrabold text-[#252C29]">
              Metric distance (km)
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5F6C64]">
              Odometer readings, service intervals, and weekly pace estimates are displayed in
              kilometers throughout Garahe.
            </p>
          </section>

          <section className={`${glassSurface} flex flex-col justify-between rounded-[24px] p-5`}>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[#244C3A]">
                  <Info className="h-4 w-4" aria-hidden="true" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em]">
                    About Garahe
                  </p>
                </span>
                <span className="rounded-full border border-white/85 bg-white/75 px-2.5 py-0.5 tabular-nums text-[11px] font-extrabold text-[#244C3A]">
                  v{packageInfo.version}
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-extrabold text-[#252C29]">
                Your digital garage
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5F6C64]">
                Keep vehicle profiles, maintenance schedules, and service records organized in
                one offline-capable companion.
              </p>
            </div>
          </section>
        </div>

        {/* Danger Zone: Reset Local Garage */}
        <section
          style={{ animationDelay: '165ms' }}
          className="garahe-widget-enter flex flex-col gap-4 rounded-[24px] border border-[#CC4B45]/25 bg-[#FCEBE8]/55 p-5 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_12px_30px_-18px_rgba(165,63,57,0.2),inset_0_1px_1px_rgba(255,255,255,0.85)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#CC4B45]/14 text-[#A53F39]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[#82322C]">Reset local garage</h3>
              <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-[#8E4B46]">
                Permanently remove all vehicles, maintenance schedules, and service history saved
                in this browser. Export a backup first if you may need these records later.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setResetError(null);
              setResetDialogOpen(true);
            }}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#CC4B45]/35 bg-white/80 px-4 text-xs font-bold text-[#A53F39] shadow-xs transition hover:bg-[#A53F39] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC4B45]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset garage
          </button>
        </section>
      </div>

      {/* Restore Confirmation Dialog */}
      {backupToRestore && (
        <AppDialog
          title="Replace local garage data?"
          description="Restoring this backup replaces all vehicle, maintenance, and service history currently stored in this browser."
          onClose={closeRestoreDialog}
        >
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/85 bg-white/65 p-4 text-sm text-[#303936] backdrop-blur-md">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                Backup contents
              </p>
              <p className="mt-1.5 tabular-nums text-sm font-extrabold text-[#252C29]">
                {backupToRestore.data.vehicles.length}{' '}
                {backupToRestore.data.vehicles.length === 1 ? 'vehicle' : 'vehicles'} ·{' '}
                {backupToRestore.data.trackedComponents.length} maintenance items ·{' '}
                {backupToRestore.data.serviceLogs.length}{' '}
                {backupToRestore.data.serviceLogs.length === 1
                  ? 'service record'
                  : 'service records'}
              </p>
              <p className="mt-1 text-xs font-medium text-[#5F6C64]">
                Created {new Date(backupToRestore.exportedAt).toLocaleString()}
              </p>
            </div>

            <DialogError message={restoreError} />

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeRestoreDialog}
                disabled={isRestoring}
                className="min-h-12 rounded-2xl border border-white/85 bg-white/70 px-4 text-xs font-bold text-[#4E5A53] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={restoreBackup}
                disabled={isRestoring}
                className="garahe-primary-button min-h-12 rounded-2xl bg-[#244C3A] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1B3C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] disabled:cursor-wait disabled:opacity-60"
              >
                {isRestoring ? 'Restoring…' : 'Replace with this backup'}
              </button>
            </div>
          </div>
        </AppDialog>
      )}

      {/* Reset Confirmation Dialog */}
      {resetDialogOpen && (
        <AppDialog
          title="Reset this garage?"
          description="This permanently removes all vehicles, maintenance schedules, registration checklist progress, and service history from this browser. This cannot be undone unless you have an exported backup."
          onClose={() => {
            if (!isResetting) setResetDialogOpen(false);
          }}
        >
          <div className="space-y-4">
            <DialogError message={resetError} />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setResetDialogOpen(false)}
                disabled={isResetting}
                className="min-h-12 rounded-2xl border border-white/85 bg-white/70 px-4 text-xs font-bold text-[#4E5A53] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] disabled:opacity-50"
              >
                Keep my data
              </button>
              <button
                type="button"
                onClick={confirmReset}
                disabled={isResetting}
                className="min-h-12 rounded-2xl bg-[#A53F39] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#88322D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A53F39] disabled:cursor-wait disabled:opacity-60"
              >
                {isResetting ? 'Resetting…' : 'Reset all local data'}
              </button>
            </div>
          </div>
        </AppDialog>
      )}
    </div>
  );
}