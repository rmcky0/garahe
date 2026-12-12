import { db } from '../database';
import { EMPTY_REGISTRATION_CHECKLIST } from '../../../domain/vehicle/registrationRequirements';
import type { RegistrationRequirementId } from '../../../domain/vehicle/models';

export async function setRegistrationRequirement(
  vehicleId: number,
  requirementId: RegistrationRequirementId,
  completed: boolean
): Promise<void> {
  await db.transaction('rw', db.vehicles, async () => {
    const vehicle = await db.vehicles.get(vehicleId);
    if (!vehicle) throw new Error(`Vehicle ${vehicleId} was not found`);

    await db.vehicles.update(vehicleId, {
      registrationChecklist: {
        ...EMPTY_REGISTRATION_CHECKLIST,
        ...vehicle.registrationChecklist,
        [requirementId]: completed,
      },
    });
  });
}
