export type MaintenanceTemplate = 'scooter' | 'chain_moto' | 'car';
export type IssueSeverity = 'monitor' | 'service_soon' | 'stop_riding';
export type HealthStatus = 'good' | 'due_soon' | 'overdue';
export type RegistrationRequirementId = 'or-cr' | 'ctpl-insurance' | 'pmvic-emission';
export type LtoWindowStatus = 'upcoming' | 'within_window' | 'past_due';

export interface RegistrationChecklist {
  'or-cr': boolean;
  'ctpl-insurance': boolean;
  'pmvic-emission': boolean;
}

export interface VehicleTypeOption {
  id: string;
  label: string;
  group: 'Two-Wheelers & Three-Wheelers' | 'Passenger Cars & Family' | 'Utility & Commercial';
  template: MaintenanceTemplate;
}

export interface CommonIssue {
  symptom: string;
  likelyCause: string;
  whatToDo: string;
  severity: IssueSeverity;
}

export interface ComponentGuide {
  id: string;
  vehicleType: 'motorcycle' | 'car';
  name: string;
  defaultIntervalKm: number;
  defaultIntervalMonths: number;
  maintenanceSteps: string[];
  commonIssues: CommonIssue[];
}

export interface UserVehicle {
  id?: number;
  name: string;
  modelVersion?: string;
  manufacturer?: string;
  imageUrl?: string;
  vehicleTypeId: string;
  type: 'motorcycle' | 'car';
  currentOdometer: number;
  weeklyDistanceKm: number;
  plateNumber: string;
  registrationChecklist?: RegistrationChecklist;
  updatedAt: string;
  colorName?: string;
  colorHex?: string;
  colorOrigin?: 'original' | 'modified';
}

export interface TrackedComponent {
  id?: number;
  vehicleId: number;
  guideId: string;
  customIntervalKm: number;
  lastServicedOdometer: number;
  lastServicedDate: string;
  baselineServicedOdometer?: number;
  baselineServicedDate?: string;
}

export interface ServiceLog {
  id?: number;
  trackedComponentId: number;
  odometerAtService: number;
  date: string;
  cost?: number;
  notes?: string;
}

export interface VehicleModelOption {
  id: string;
  name: string;
  manufacturer: string;
  vehicleTypeId: string;
  subtitle: string;
  imageUrl: string;
  versions?: string[];
  colorVariants?: VehicleColorVariant[];
  colorVariantsByVersion?: Record<string, VehicleColorVariant[]>;
}

export interface VehicleColorVariant {
  name: string;
  hex: string;
  imageUrl: string;
}


export function getModelColorVariants(
  model: VehicleModelOption | undefined,
  version?: string
): VehicleColorVariant[] {
  if (!model) return [];

  if (version && model.colorVariantsByVersion?.[version]) {
    return model.colorVariantsByVersion[version];
  }

  if (model.colorVariants?.length) {
    return model.colorVariants;
  }

  if (model.colorVariantsByVersion) {
    const seen = new Set<string>();
    return Object.values(model.colorVariantsByVersion)
      .flat()
      .filter((variant) => {
        const key = `${variant.name.toLowerCase()}|${variant.imageUrl}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }

  return [];
}