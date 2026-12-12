import { useCallback, useState, type FormEvent } from 'react';
import type { RegistrationRequirementId, UserVehicle } from '../../../domain/vehicle/models';
import { setRegistrationRequirement } from '../../../data/local/services/registrationChecklist';
import {
  createServiceRecord,
  deleteServiceRecord,
  updateServiceRecord,
} from '../../../data/local/services/serviceRecords';
import { updateVehicleDetails, updateVehicleOdometer } from '../../../data/local/services/vehicleRecords';
import type { ComponentRecord, ServiceLogChanges } from '../../../domain/vehicle/types';
import { formatKilometers, localDateValue } from '../../../domain/vehicle/utils';
import { getSavedVehicleImageUrl } from '../../../shared/data/vehicleModels';

export type GarageModalType = 'odometer' | 'service' | 'edit-vehicle' | null;

export function useDashboardActions({
  vehicle,
  componentRecords,
  onReset,
}: {
  vehicle: UserVehicle | undefined;
  componentRecords: ComponentRecord[];
  onReset: () => Promise<void>;
}) {
  const [modal, setModal] = useState<GarageModalType>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [odometerInput, setOdometerInput] = useState('');
  const [serviceComponentId, setServiceComponentId] = useState<number | ''>('');
  const [serviceOdometer, setServiceOdometer] = useState('');
  const [serviceDate, setServiceDate] = useState(localDateValue());
  const [serviceCost, setServiceCost] = useState('');
  const [serviceNotes, setServiceNotes] = useState('');
  const [editedName, setEditedName] = useState('');
  const [editedPlate, setEditedPlate] = useState('');
  const [editedWeeklyDistance, setEditedWeeklyDistance] = useState('');
  const [editedColorName, setEditedColorName] = useState('');
  const [editedColorHex, setEditedColorHex] = useState('#1E2220');
  const [editedColorOrigin, setEditedColorOrigin] = useState<'original' | 'modified'>('original');
  const [editedImageUrl, setEditedImageUrl] = useState('');

  const closeDialog = useCallback(() => {
    setModal(null);
    setActionError(null);
  }, []);

  const dismissFeedback = useCallback(() => setFeedback(null), []);
  const dismissPageError = useCallback(() => setPageError(null), []);

  const openOdometerDialog = () => {
    if (!vehicle) return;
    setActionError(null);
    setOdometerInput(String(vehicle.currentOdometer));
    setModal('odometer');
  };

  const openServiceDialog = (componentId?: number) => {
    if (!vehicle) return;
    const defaultComponent = componentId ?? componentRecords.find((record) => record.tracked.id !== undefined)?.tracked.id;
    setActionError(null);
    setServiceComponentId(defaultComponent ?? '');
    setServiceOdometer(String(vehicle.currentOdometer));
    setServiceDate(localDateValue());
    setServiceCost('');
    setServiceNotes('');
    setModal('service');
  };

  const openEditDialog = () => {
    if (!vehicle) return;
    setActionError(null);
    setEditedName(vehicle.name);
    setEditedPlate(vehicle.plateNumber);
    setEditedWeeklyDistance(String(vehicle.weeklyDistanceKm));
    setModal('edit-vehicle');
    setEditedColorName(vehicle.colorName ?? '');
    setEditedColorHex(vehicle.colorHex ?? '#1E2220');
    setEditedColorOrigin(vehicle.colorOrigin ?? 'original');
    setEditedImageUrl(getSavedVehicleImageUrl(vehicle) ?? '');
  };

  const saveOdometer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    if (!vehicle) {
      setActionError('Vehicle details are unavailable. No changes were saved.');
      return;
    }

    const newOdometer = Number(odometerInput);
    if (!Number.isSafeInteger(newOdometer) || newOdometer <= vehicle.currentOdometer) {
      setActionError(`Enter a whole-number reading greater than the current ${formatKilometers(vehicle.currentOdometer)}.`);
      return;
    }
    if (vehicle.id === undefined) {
      setActionError('This vehicle is missing its local database ID. No changes were saved.');
      return;
    }

    try {
      await updateVehicleOdometer(vehicle.id, newOdometer, localDateValue());
      setModal(null);
      setFeedback('Odometer updated. Maintenance estimates are refreshed.');
    } catch {
      setActionError('Could not update the odometer in local storage. Please try again.');
    }
  };

  const saveServiceLog = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    if (!vehicle) {
      setActionError('Vehicle details are unavailable. No service record was saved.');
      return;
    }

    const record = componentRecords.find((item) => item.tracked.id === serviceComponentId);
    const componentId = record?.tracked.id;
    const odometerAtService = Number(serviceOdometer);
    const cost = serviceCost.trim() === '' ? undefined : Number(serviceCost);
    const today = localDateValue();

    if (componentId === undefined) {
      setActionError('Choose a maintenance item before saving this service.');
      return;
    }
    if (!Number.isSafeInteger(odometerAtService) || odometerAtService < 0 || odometerAtService > vehicle.currentOdometer) {
      setActionError('Service mileage must be a whole number between 0 and the current odometer reading.');
      return;
    }
    if (!serviceDate || serviceDate > today || Number.isNaN(new Date(`${serviceDate}T00:00:00`).getTime())) {
      setActionError('Choose a valid service date that is not in the future.');
      return;
    }
    if (cost !== undefined && (!Number.isFinite(cost) || cost < 0)) {
      setActionError('Enter a valid service cost of 0 or more.');
      return;
    }

    try {
      await createServiceRecord(componentId, {
        odometerAtService,
        date: serviceDate,
        cost,
        notes: serviceNotes.trim() || undefined,
      });
      setModal(null);
      setFeedback('Service record saved to your garage.');
    } catch {
      setActionError('Could not save this service record locally. Please try again.');
    }
  };

  const updateServiceLog = async (id: number, changes: ServiceLogChanges) => {
    await updateServiceRecord(id, changes);
    setFeedback('Service record updated. Maintenance estimates are refreshed.');
  };

  const deleteServiceLog = async (id: number) => {
    await deleteServiceRecord(id);
    setFeedback('Service record deleted. Maintenance estimates are refreshed.');
  };

  const updateRegistrationRequirement = async (
    requirementId: RegistrationRequirementId,
    completed: boolean
  ) => {
    setPageError(null);
    if (vehicle?.id === undefined) {
      setPageError('This vehicle is missing its local database ID. No checklist changes were saved.');
      return;
    }

    try {
      await setRegistrationRequirement(vehicle.id, requirementId, completed);
      setFeedback('Registration checklist updated.');
    } catch {
      setPageError('Could not save the registration checklist locally. Your change was not confirmed.');
    }
  };

  const saveVehicleDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActionError(null);
    if (!vehicle) {
      setActionError('Vehicle details are unavailable. No changes were saved.');
      return;
    }

    const weeklyDistance = Number(editedWeeklyDistance);
    const name = editedName.trim();
    if (!name) {
      setActionError('Enter a vehicle name before saving.');
      return;
    }
    if (!Number.isSafeInteger(weeklyDistance) || weeklyDistance <= 0) {
      setActionError('Enter a whole-number weekly distance greater than 0 km.');
      return;
    }
    if (vehicle.id === undefined) {
      setActionError('This vehicle is missing its local database ID. No changes were saved.');
      return;
    }

    try {
      await updateVehicleDetails(vehicle.id, {
        name,
        plateNumber: editedPlate.trim().toUpperCase(),
        weeklyDistanceKm: Math.round(weeklyDistance),
        updatedAt: localDateValue(),
        colorName: editedColorName.trim() || undefined,
        colorHex: editedColorHex,
        colorOrigin: editedColorOrigin,
        imageUrl: editedImageUrl || undefined,
      });
      setModal(null);
      setFeedback('Vehicle details updated.');
    } catch {
      setActionError('Could not update this vehicle in local storage. Please try again.');
    }
  };

  const resetGarage = async () => {
    setPageError(null);
    await onReset();
  };

  return {
    modal,
    actionError,
    pageError,
    feedback,
    setFeedback,
    dismissFeedback,
    dismissPageError,
    odometerInput,
    setOdometerInput,
    serviceComponentId,
    setServiceComponentId,
    serviceOdometer,
    setServiceOdometer,
    serviceDate,
    setServiceDate,
    serviceCost,
    setServiceCost,
    serviceNotes,
    setServiceNotes,
    editedName,
    setEditedName,
    editedPlate,
    setEditedPlate,
    editedWeeklyDistance,
    setEditedWeeklyDistance,
    closeDialog,
    openOdometerDialog,
    openServiceDialog,
    openEditDialog,
    saveOdometer,
    saveServiceLog,
    updateServiceLog,
    deleteServiceLog,
    updateRegistrationRequirement,
    saveVehicleDetails,
    resetGarage,
    editedColorName,
    setEditedColorName,
    editedColorHex,
    setEditedColorHex,
    editedColorOrigin,
    setEditedColorOrigin,
    editedImageUrl,
    setEditedImageUrl,
  };
}

export type DashboardActions = ReturnType<typeof useDashboardActions>;
