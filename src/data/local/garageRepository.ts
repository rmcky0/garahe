import { db } from './database';
import type { ServiceLog, TrackedComponent, UserVehicle } from '../../domain/vehicle/models';

type NewTrackedComponent = Pick<
  TrackedComponent,
  'guideId' | 'customIntervalKm' | 'lastServicedOdometer' | 'lastServicedDate'
>;

export async function listVehicles(): Promise<UserVehicle[]> {
  return db.vehicles.toArray();
}

export async function listTrackedComponents(vehicleId: number): Promise<TrackedComponent[]> {
  return db.trackedComponents.where('vehicleId').equals(vehicleId).toArray();
}

export async function listServiceLogs(): Promise<ServiceLog[]> {
  return db.serviceLogs.toArray();
}

export async function getGarageRecordCounts() {
  const [vehicles, trackedComponents, serviceLogs] = await Promise.all([
    db.vehicles.count(),
    db.trackedComponents.count(),
    db.serviceLogs.count(),
  ]);
  return { vehicles, trackedComponents, serviceLogs };
}

export async function createVehicleWithComponents(
  vehicle: Omit<UserVehicle, 'id'>,
  components: readonly NewTrackedComponent[]
): Promise<number> {
  return db.transaction('rw', db.vehicles, db.trackedComponents, async () => {
    const vehicleId = await db.vehicles.add(vehicle);
    await db.trackedComponents.bulkAdd(
      components.map((component) => ({ vehicleId, ...component }))
    );
    return vehicleId;
  });
}

export async function clearGarageData(): Promise<void> {
  await db.transaction('rw', db.vehicles, db.trackedComponents, db.serviceLogs, async () => {
    await db.vehicles.clear();
    await db.trackedComponents.clear();
    await db.serviceLogs.clear();
  });
}
