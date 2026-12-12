import { db } from '../database';
import type { UserVehicle } from '../../../domain/vehicle/models';

type VehicleDetailsChanges = Pick<
  UserVehicle,
  | 'name'
  | 'plateNumber'
  | 'weeklyDistanceKm'
  | 'updatedAt'
  | 'colorName'
  | 'colorHex'
  | 'colorOrigin'
  | 'imageUrl'
>;

export async function updateVehicleOdometer(
  vehicleId: number,
  currentOdometer: number,
  updatedAt: string
): Promise<void> {
  const updated = await db.vehicles.update(vehicleId, { currentOdometer, updatedAt });
  if (!updated) throw new Error('Vehicle not found');
}

export async function updateVehicleDetails(
  vehicleId: number,
  changes: VehicleDetailsChanges
): Promise<void> {
  const updated = await db.vehicles.update(vehicleId, changes);
  if (!updated) throw new Error('Vehicle not found');
}
