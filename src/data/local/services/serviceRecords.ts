import { db } from '../database';
import type { ServiceLog, TrackedComponent } from '../../../domain/vehicle/models';
import type { ServiceLogChanges } from '../../../domain/vehicle/types';

function compareServiceLogs(
  a: Pick<ServiceLog, 'date' | 'odometerAtService'> & Partial<Pick<ServiceLog, 'id'>>,
  b: Pick<ServiceLog, 'date' | 'odometerAtService'> & Partial<Pick<ServiceLog, 'id'>>
) {
  return (
    a.date.localeCompare(b.date) ||
    a.odometerAtService - b.odometerAtService ||
    (a.id ?? 0) - (b.id ?? 0)
  );
}

function getLatestServiceLog(logs: ServiceLog[]) {
  return [...logs].sort(compareServiceLogs).at(-1);
}

async function ensureServiceBaseline(
  tracked: TrackedComponent,
  logs: ServiceLog[]
): Promise<TrackedComponent> {
  if (
    tracked.baselineServicedOdometer !== undefined &&
    tracked.baselineServicedDate !== undefined
  ) {
    return tracked;
  }

  const sortedLogs = [...logs].sort(compareServiceLogs);
  const latestLog = sortedLogs.at(-1);
  const trackedMatchesLatest =
    latestLog?.date === tracked.lastServicedDate &&
    latestLog.odometerAtService === tracked.lastServicedOdometer;
  // Legacy logs lack a baseline snapshot; retain the oldest known service as the best fallback.
  const baselineLog = trackedMatchesLatest ? sortedLogs[0] : undefined;
  const baseline = {
    baselineServicedOdometer: baselineLog?.odometerAtService ?? tracked.lastServicedOdometer,
    baselineServicedDate: baselineLog?.date ?? tracked.lastServicedDate,
  };

  if (tracked.id === undefined) {
    throw new Error('Tracked component is missing its database ID.');
  }

  await db.trackedComponents.update(tracked.id, baseline);
  return { ...tracked, ...baseline };
}

async function refreshLastService(tracked: TrackedComponent) {
  if (tracked.id === undefined) {
    throw new Error('Tracked component is missing its database ID.');
  }

  const logs = await db.serviceLogs.where('trackedComponentId').equals(tracked.id).toArray();
  const baseline = await ensureServiceBaseline(tracked, logs);
  const latestLog = getLatestServiceLog(logs);
  const useLatestLog =
    latestLog !== undefined &&
    compareServiceLogs(latestLog, {
      date: baseline.baselineServicedDate ?? baseline.lastServicedDate,
      odometerAtService:
        baseline.baselineServicedOdometer ?? baseline.lastServicedOdometer,
    }) >= 0;

  await db.trackedComponents.update(tracked.id, {
    lastServicedDate: useLatestLog ? latestLog.date : baseline.baselineServicedDate ?? baseline.lastServicedDate,
    lastServicedOdometer: useLatestLog
      ? latestLog.odometerAtService
      : baseline.baselineServicedOdometer ?? baseline.lastServicedOdometer,
  });
}

export async function createServiceRecord(
  trackedComponentId: number,
  changes: ServiceLogChanges
) {
  await db.transaction('rw', db.trackedComponents, db.serviceLogs, async () => {
    const tracked = await db.trackedComponents.get(trackedComponentId);
    if (!tracked) throw new Error('Maintenance item no longer exists.');

    const priorLogs = await db.serviceLogs
      .where('trackedComponentId')
      .equals(trackedComponentId)
      .toArray();
    await ensureServiceBaseline(tracked, priorLogs);
    await db.serviceLogs.add({ trackedComponentId, ...changes });
    const updatedTracked = await db.trackedComponents.get(trackedComponentId);
    if (!updatedTracked) throw new Error('Maintenance item no longer exists.');
    await refreshLastService(updatedTracked);
  });
}

export async function updateServiceRecord(id: number, changes: ServiceLogChanges) {
  await db.transaction('rw', db.trackedComponents, db.serviceLogs, async () => {
    const log = await db.serviceLogs.get(id);
    if (!log) throw new Error('Service record no longer exists.');

    const tracked = await db.trackedComponents.get(log.trackedComponentId);
    if (!tracked) throw new Error('Maintenance item no longer exists.');

    const priorLogs = await db.serviceLogs
      .where('trackedComponentId')
      .equals(log.trackedComponentId)
      .toArray();
    await ensureServiceBaseline(tracked, priorLogs);
    await db.serviceLogs.update(id, changes);
    const updatedTracked = await db.trackedComponents.get(log.trackedComponentId);
    if (!updatedTracked) throw new Error('Maintenance item no longer exists.');
    await refreshLastService(updatedTracked);
  });
}

export async function deleteServiceRecord(id: number) {
  await db.transaction('rw', db.trackedComponents, db.serviceLogs, async () => {
    const log = await db.serviceLogs.get(id);
    if (!log) throw new Error('Service record no longer exists.');

    const tracked = await db.trackedComponents.get(log.trackedComponentId);
    if (!tracked) throw new Error('Maintenance item no longer exists.');

    const priorLogs = await db.serviceLogs
      .where('trackedComponentId')
      .equals(log.trackedComponentId)
      .toArray();
    await ensureServiceBaseline(tracked, priorLogs);
    await db.serviceLogs.delete(id);
    const updatedTracked = await db.trackedComponents.get(log.trackedComponentId);
    if (!updatedTracked) throw new Error('Maintenance item no longer exists.');
    await refreshLastService(updatedTracked);
  });
}
