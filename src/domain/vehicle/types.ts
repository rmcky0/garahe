import type { ComponentGuide, HealthStatus, TrackedComponent } from './models';

export interface ComponentHealth {
  nextDueOdo: number;
  remainingKm: number;
  progressPercent: number;
  estimatedDaysLeft: number;
  estimatedDueDate: string;
  status: HealthStatus;
}

export type MaintenanceFilter = 'all' | HealthStatus;

export interface ServiceLogChanges {
  date: string;
  odometerAtService: number;
  cost?: number;
  notes?: string;
}

export interface ComponentRecord {
  tracked: TrackedComponent;
  guide: ComponentGuide | undefined;
  health: ComponentHealth | undefined;
  estimatedDateAvailable: boolean;
}
