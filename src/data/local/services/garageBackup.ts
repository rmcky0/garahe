import { db } from '../database';
import type { ServiceLog, TrackedComponent, UserVehicle } from '../../../domain/vehicle/models';

const BACKUP_FORMAT = 'garahe-backup';
const BACKUP_VERSION = 1;

export interface GaraheBackup {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  data: {
    vehicles: UserVehicle[];
    trackedComponents: TrackedComponent[];
    serviceLogs: ServiceLog[];
  };
}

type RecordValue = Record<string, unknown>;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === 'string';
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isRecordId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function isDateString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && !Number.isNaN(Date.parse(value));
}

function isVehicle(value: unknown): value is UserVehicle & { id: number } {
  if (!isRecord(value)) return false;
  const checklist = value.registrationChecklist;
  const validChecklist =
    checklist === undefined ||
    (isRecord(checklist) &&
      typeof checklist['or-cr'] === 'boolean' &&
      typeof checklist['ctpl-insurance'] === 'boolean' &&
      typeof checklist['pmvic-emission'] === 'boolean');

  return (
    isRecordId(value.id) &&
    isNonEmptyString(value.name) &&
    isOptionalString(value.modelVersion) &&
    isOptionalString(value.manufacturer) &&
    isOptionalString(value.imageUrl) &&
    isOptionalString(value.colorName) &&
    isOptionalString(value.colorHex) &&
    (value.colorOrigin === undefined ||
      value.colorOrigin === 'original' ||
      value.colorOrigin === 'modified') &&
    isNonEmptyString(value.vehicleTypeId) &&
    (value.type === 'motorcycle' || value.type === 'car') &&
    isNonNegativeInteger(value.currentOdometer) &&
    isNonNegativeInteger(value.weeklyDistanceKm) &&
    typeof value.plateNumber === 'string' &&
    validChecklist &&
    isDateString(value.updatedAt)
  );
}

function isTrackedComponent(value: unknown): value is TrackedComponent & { id: number } {
  if (!isRecord(value)) return false;
  return (
    isRecordId(value.id) &&
    isRecordId(value.vehicleId) &&
    isNonEmptyString(value.guideId) &&
    isNonNegativeInteger(value.customIntervalKm) &&
    isNonNegativeInteger(value.lastServicedOdometer) &&
    isDateString(value.lastServicedDate) &&
    (value.baselineServicedOdometer === undefined ||
      isNonNegativeInteger(value.baselineServicedOdometer)) &&
    (value.baselineServicedDate === undefined || isDateString(value.baselineServicedDate))
  );
}

function isServiceLog(value: unknown): value is ServiceLog & { id: number } {
  if (!isRecord(value)) return false;
  return (
    isRecordId(value.id) &&
    isRecordId(value.trackedComponentId) &&
    isNonNegativeInteger(value.odometerAtService) &&
    isDateString(value.date) &&
    (value.cost === undefined || isNonNegativeNumber(value.cost)) &&
    isOptionalString(value.notes)
  );
}

function parseRecords<T>(
  value: unknown,
  label: string,
  isExpectedRecord: (item: unknown) => item is T
): T[] {
  if (!Array.isArray(value)) {
    throw new Error(`The backup is missing its ${label} list.`);
  }
  return value.map((item, index) => {
    if (!isExpectedRecord(item)) {
      throw new Error(`The backup contains an invalid ${label} record at item ${index + 1}.`);
    }
    return item;
  });
}

function assertUniqueIds(records: Array<{ id?: number }>, label: string) {
  const ids = new Set<number>();
  for (const record of records) {
    if (record.id === undefined || ids.has(record.id)) {
      throw new Error(`The backup contains a missing or duplicate ${label} ID.`);
    }
    ids.add(record.id);
  }
}

export function parseGarageBackupJson(json: string): GaraheBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }

  if (!isRecord(parsed) || parsed.format !== BACKUP_FORMAT) {
    throw new Error('This file is not a Garahe backup.');
  }
  if (parsed.version !== BACKUP_VERSION) {
    throw new Error(`This backup version is not supported (version ${String(parsed.version)}).`);
  }
  if (!isDateString(parsed.exportedAt) || !isRecord(parsed.data)) {
    throw new Error('The backup metadata is incomplete or invalid.');
  }

  const vehicles = parseRecords(parsed.data.vehicles, 'vehicle', isVehicle);
  const trackedComponents = parseRecords(
    parsed.data.trackedComponents,
    'maintenance',
    isTrackedComponent
  );
  const serviceLogs = parseRecords(parsed.data.serviceLogs, 'service history', isServiceLog);

  assertUniqueIds(vehicles, 'vehicle');
  assertUniqueIds(trackedComponents, 'maintenance');
  assertUniqueIds(serviceLogs, 'service history');

  const vehicleIds = new Set(vehicles.map((vehicle) => vehicle.id));
  const componentIds = new Set(trackedComponents.map((component) => component.id));
  if (trackedComponents.some((component) => !vehicleIds.has(component.vehicleId))) {
    throw new Error('The backup contains maintenance records for a vehicle that is not included.');
  }
  if (serviceLogs.some((log) => !componentIds.has(log.trackedComponentId))) {
    throw new Error('The backup contains service history for a maintenance record that is not included.');
  }

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: parsed.exportedAt,
    data: { vehicles, trackedComponents, serviceLogs },
  };
}

export async function createGarageBackup(): Promise<GaraheBackup> {
  return db.transaction(
    'r',
    db.vehicles,
    db.trackedComponents,
    db.serviceLogs,
    async () => ({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      data: {
        vehicles: await db.vehicles.toArray(),
        trackedComponents: await db.trackedComponents.toArray(),
        serviceLogs: await db.serviceLogs.toArray(),
      },
    })
  );
}

export async function replaceGarageData(backup: GaraheBackup): Promise<void> {
  await db.transaction('rw', db.vehicles, db.trackedComponents, db.serviceLogs, async () => {
    await db.serviceLogs.clear();
    await db.trackedComponents.clear();
    await db.vehicles.clear();

    if (backup.data.vehicles.length) await db.vehicles.bulkAdd(backup.data.vehicles);
    if (backup.data.trackedComponents.length) {
      await db.trackedComponents.bulkAdd(backup.data.trackedComponents);
    }
    if (backup.data.serviceLogs.length) await db.serviceLogs.bulkAdd(backup.data.serviceLogs);
  });
}
