import Dexie, { type Table } from 'dexie';
import type { UserVehicle, TrackedComponent, ServiceLog } from '../../domain/vehicle/models';

export class GaraheDatabase extends Dexie {
  vehicles!: Table<UserVehicle, number>;
  trackedComponents!: Table<TrackedComponent, number>;
  serviceLogs!: Table<ServiceLog, number>;

  constructor() {
    super('GaraheDB');
    this.version(1).stores({
      vehicles: '++id, name, type',
      trackedComponents: '++id, vehicleId, guideId',
      serviceLogs: '++id, trackedComponentId, date',
    });
    this.version(2)
      .stores({
        vehicles: '++id, name, type',
        trackedComponents: '++id, vehicleId, guideId',
        serviceLogs: '++id, trackedComponentId, date',
      })
      .upgrade(async (transaction) => {
        await transaction.table('vehicles').toCollection().modify((vehicle: UserVehicle) => {
          vehicle.registrationChecklist ??= {
            'or-cr': false,
            'ctpl-insurance': false,
            'pmvic-emission': false,
          };
        });
      });
  }
}

export const db = new GaraheDatabase();
