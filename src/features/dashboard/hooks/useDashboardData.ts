import { useMemo } from 'react';
import { PARTS_CATALOG } from '../../../shared/data/partsCatalog';
import { listServiceLogs, listTrackedComponents } from '../../../data/local/garageRepository';
import { useLocalQuery } from '../../../data/local/useLocalQuery';
import type { HealthStatus, TrackedComponent, UserVehicle } from '../../../domain/vehicle/models';
import { calculateComponentHealth } from '../../../domain/vehicle/calculations';
import type { ComponentRecord } from '../../../domain/vehicle/types';
import type { MaintenanceFilter } from '../../../domain/vehicle/types';
import type { MaintenanceSort } from '../../maintenance/types';

const EMPTY_TRACKED_COMPONENTS: TrackedComponent[] = [];

export function useDashboardData(
  vehicle: UserVehicle | undefined,
  maintenanceFilter: MaintenanceFilter,
  maintenanceSort: MaintenanceSort
) {
  const trackedComponents = useLocalQuery(
    () =>
      vehicle?.id === undefined
        ? Promise.resolve([] as TrackedComponent[])
        : listTrackedComponents(vehicle.id),
    [vehicle?.id]
  );
  const allServiceLogs = useLocalQuery(listServiceLogs, []);
  const currentComponents = trackedComponents ?? EMPTY_TRACKED_COMPONENTS;
  const trackedIds = useMemo(
    () => new Set(currentComponents.flatMap((component) => (component.id === undefined ? [] : [component.id]))),
    [currentComponents]
  );
  const serviceLogs = useMemo(
    () =>
      (allServiceLogs ?? [])
        .filter((log) => trackedIds.has(log.trackedComponentId))
        .sort((a, b) => b.date.localeCompare(a.date) || (b.id ?? 0) - (a.id ?? 0)),
    [allServiceLogs, trackedIds]
  );
  const componentRecords = useMemo<ComponentRecord[]>(() => {
    if (!vehicle) return [];
    return currentComponents
      .map((tracked) => {
        const guide = PARTS_CATALOG.find((item) => item.id === tracked.guideId);
        const intervalKm = tracked.customIntervalKm || guide?.defaultIntervalKm || 0;
        const health =
          intervalKm > 0
            ? calculateComponentHealth(
                vehicle.currentOdometer,
                tracked.lastServicedOdometer,
                intervalKm,
                vehicle.weeklyDistanceKm
              )
            : undefined;
        return {
          tracked,
          guide,
          health,
          estimatedDateAvailable:
            Number.isFinite(vehicle.weeklyDistanceKm) && vehicle.weeklyDistanceKm > 0,
        };
      })
      .sort((a, b) => {
        const order: Record<HealthStatus, number> = { overdue: 0, due_soon: 1, good: 2 };
        const aOrder = a.health ? order[a.health.status] : 3;
        const bOrder = b.health ? order[b.health.status] : 3;
        if (aOrder !== bOrder) return aOrder - bOrder;
        return (a.health?.remainingKm ?? Infinity) - (b.health?.remainingKm ?? Infinity);
      });
  }, [currentComponents, vehicle]);
  const counts = useMemo(
    () =>
      componentRecords.reduce(
        (result, record) => {
          if (record.health) result[record.health.status] += 1;
          return result;
        },
        { good: 0, due_soon: 0, overdue: 0 }
      ),
    [componentRecords]
  );
  const maintenanceRecords = useMemo(() => {
    const filtered = componentRecords.filter(
      (record) => maintenanceFilter === 'all' || record.health?.status === maintenanceFilter
    );
    return filtered.sort((a, b) => {
      if (maintenanceSort === 'name') {
        return (a.guide?.name ?? a.tracked.guideId).localeCompare(b.guide?.name ?? b.tracked.guideId);
      }
      if (maintenanceSort === 'date') {
        const aDays = a.estimatedDateAvailable ? a.health?.estimatedDaysLeft ?? Infinity : Infinity;
        const bDays = b.estimatedDateAvailable ? b.health?.estimatedDaysLeft ?? Infinity : Infinity;
        return aDays - bDays;
      }
      if (maintenanceSort === 'distance') {
        return (a.health?.remainingKm ?? Infinity) - (b.health?.remainingKm ?? Infinity);
      }

      const priority: Record<HealthStatus, number> = { overdue: 0, due_soon: 1, good: 2 };
      const aPriority = a.health ? priority[a.health.status] : 3;
      const bPriority = b.health ? priority[b.health.status] : 3;
      return aPriority - bPriority || (a.health?.remainingKm ?? Infinity) - (b.health?.remainingKm ?? Infinity);
    });
  }, [componentRecords, maintenanceFilter, maintenanceSort]);
  const componentById = useMemo(
    () =>
      new Map(
        componentRecords.flatMap((record) =>
          record.tracked.id === undefined ? [] : [[record.tracked.id, record] as const]
        )
      ),
    [componentRecords]
  );

  return {
    trackedComponents,
    allServiceLogs,
    currentComponents,
    serviceLogs,
    componentRecords,
    counts,
    maintenanceRecords,
    componentById,
    isLoading: trackedComponents === undefined || allServiceLogs === undefined,
  };
}
