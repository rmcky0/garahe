import { useState } from 'react';
import { Navigate, useMatch, useNavigate, useSearchParams } from 'react-router-dom';
import { VEHICLE_TYPES } from '../../shared/data/vehicleModels';
import type { UserVehicle } from '../../domain/vehicle/models';
import { getLtoSchedule } from '../../domain/vehicle/calculations';
import type { ComponentRecord, MaintenanceFilter } from '../../domain/vehicle/types';
import ComponentDetailPage from '../../features/maintenance/components/ComponentDetailPage';
import MaintenancePage from '../../features/maintenance/components/MaintenancePage';
import type { DetailTab, MaintenanceSort } from '../../features/maintenance/types';
import ServiceHistoryPage from '../../features/service/components/ServiceHistoryPage';
import GuidePage from '../../features/guide/components/GuidePage';
import RegistrationPage from '../../features/registration/components/RegistrationPage';
import SettingsPage from '../../features/settings/components/SettingsPage';
import GaraheMainContent from '../../shared/components/layout/GaraheMainContent';
import GaraheNavigation from '../../shared/components/navigation/GaraheNavigation';
import DashboardPage from '../../features/dashboard/components/DashboardPage';
import GarageDialogs from '../../features/dashboard/components/GarageDialogs';
import { useDashboardActions } from '../../features/dashboard/hooks/useDashboardActions';
import { useDashboardData } from '../../features/dashboard/hooks/useDashboardData';

type GarageSection =
  | 'overview'
  | 'maintenance'
  | 'service-history'
  | 'guides'
  | 'registration'
  | 'settings';

interface GarageLayoutProps {
  vehicles: UserVehicle[];
  onReset: () => Promise<void>;
}

const sectionTitles: Record<GarageSection, string> = {
  overview: 'Your Garage',
  maintenance: 'Maintenance',
  'service-history': 'Service history',
  guides: 'Maintenance guides',
  registration: 'Registration',
  settings: 'Garage settings',
};

function GarageLayout({ vehicles, onReset }: GarageLayoutProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const overviewMatch = useMatch({ path: '/dashboard', end: true });
  const maintenanceMatch = useMatch({ path: '/maintenance', end: true });
  const serviceHistoryMatch = useMatch({ path: '/service', end: true });
  const guidesMatch = useMatch({ path: '/guide', end: true });
  const registrationMatch = useMatch({ path: '/registration', end: true });
  const settingsMatch = useMatch({ path: '/settings', end: true });
  const componentMatch = useMatch({ path: '/maintenance/components/:componentId', end: true });
  const componentIdParam = componentMatch?.params.componentId;
  const componentDetailId = componentIdParam === undefined ? undefined : Number(componentIdParam);
  const routeSectionMatches: Array<[boolean, GarageSection]> = [
    [overviewMatch !== null, 'overview'],
    [maintenanceMatch !== null || componentMatch !== null, 'maintenance'],
    [serviceHistoryMatch !== null, 'service-history'],
    [guidesMatch !== null, 'guides'],
    [registrationMatch !== null, 'registration'],
    [settingsMatch !== null, 'settings'],
  ];
  const activeSection = routeSectionMatches.find(([matches]) => matches)?.[1];
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | undefined>(vehicles[0]?.id);
  const vehicle = vehicles.find((item) => item.id === selectedVehicleId) ?? vehicles[0];
  const [maintenanceFilter, setMaintenanceFilter] = useState<MaintenanceFilter>('all');
  const [maintenanceSort, setMaintenanceSort] = useState<MaintenanceSort>('urgent');
  const {
    serviceLogs,
    componentRecords,
    counts,
    maintenanceRecords,
    componentById,
    isLoading,
  } = useDashboardData(vehicle, maintenanceFilter, maintenanceSort);
  const actions = useDashboardActions({ vehicle, componentRecords, onReset });
  const vehicleTypeLabel =
    VEHICLE_TYPES.find((type) => type.id === vehicle?.vehicleTypeId)?.label ?? vehicle?.type ?? 'Vehicle';
  const currentTabValue = searchParams.get('tab');
  const activeDetailTab: DetailTab =
    currentTabValue === 'how-to' || currentTabValue === 'issues' ? currentTabValue : 'service-log';

  const {
    pageError,
    feedback,
    dismissFeedback,
    dismissPageError,
    openOdometerDialog,
    openServiceDialog,
    openEditDialog,
    updateServiceLog,
    deleteServiceLog,
    updateRegistrationRequirement,
    resetGarage,
  } = actions;

  if (!vehicle) return <Navigate to="/" replace />;
  if (!activeSection) return <Navigate to="/dashboard" replace />;
  if (
    componentMatch &&
    (componentDetailId === undefined ||
      !Number.isSafeInteger(componentDetailId) ||
      !componentById.has(componentDetailId))
  ) {
    return <Navigate to="/maintenance" replace />;
  }

  const validRecords = componentRecords.filter((record) => record.health);
  const goodPercent =
    validRecords.length > 0 ? Math.round((counts.good / validRecords.length) * 100) : 0;
  const selectedRecord =
    componentDetailId === undefined ? undefined : componentById.get(componentDetailId);
  const selectedComponentLogs = selectedRecord?.tracked.id === undefined
    ? []
    : serviceLogs.filter((log) => log.trackedComponentId === selectedRecord.tracked.id);
  const ltoSchedule = getLtoSchedule(vehicle.plateNumber);
  const navigationTitle = selectedRecord?.guide?.name ?? sectionTitles[activeSection];

  const openComponent = (record: ComponentRecord, tab?: DetailTab) => {
    if (record.tracked.id === undefined) return;
    navigate(`/maintenance/components/${record.tracked.id}${tab ? `?tab=${tab}` : ''}`);
  };

  const changeDetailTab = (tab: DetailTab) => {
    setSearchParams({ tab });
  };

  const pageContent = componentDetailId !== undefined ? (
    <ComponentDetailPage
      selectedRecord={selectedRecord}
      activeDetailTab={activeDetailTab}
      selectedComponentLogs={selectedComponentLogs}
      componentById={componentById}
      onBack={() => navigate(-1)}
      openServiceDialog={openServiceDialog}
      changeDetailTab={changeDetailTab}
    />
  ) : activeSection === 'overview' ? (
    <DashboardPage
      vehicle={vehicle}
      vehicleTypeLabel={vehicleTypeLabel}
      vehicles={vehicles}
      goodPercent={goodPercent}
      counts={counts}
      isLoading={isLoading}
      componentRecords={componentRecords}
      serviceLogs={serviceLogs}
      openOdometerDialog={openOdometerDialog}
      openServiceDialog={openServiceDialog}
      openEditVehicle={openEditDialog}
      onSelectVehicle={setSelectedVehicleId}
      ltoSchedule={ltoSchedule}
    />
  ) : activeSection === 'maintenance' ? (
    <MaintenancePage
      vehicle={vehicle}
      isLoading={isLoading}
      componentRecords={componentRecords}
      counts={counts}
      maintenanceFilter={maintenanceFilter}
      setMaintenanceFilter={setMaintenanceFilter}
      maintenanceSort={maintenanceSort}
      setMaintenanceSort={setMaintenanceSort}
      maintenanceRecords={maintenanceRecords}
      openServiceDialog={openServiceDialog}
      openComponent={openComponent}
    />
  ) : activeSection === 'service-history' ? (
    <ServiceHistoryPage
      key={vehicle.id ?? vehicle.name}
      vehicle={vehicle}
      isLoading={isLoading}
      serviceLogs={serviceLogs}
      componentById={componentById}
      openServiceDialog={openServiceDialog}
      openComponent={openComponent}
      onUpdateServiceLog={updateServiceLog}
      onDeleteServiceLog={deleteServiceLog}
    />
  ) : activeSection === 'guides' ? (
    <GuidePage vehicle={vehicle} componentRecords={componentRecords} />
  ) : activeSection === 'registration' ? (
    <RegistrationPage
      vehicle={vehicle}
      ltoSchedule={ltoSchedule}
      openEditDialog={openEditDialog}
      onToggleRequirement={updateRegistrationRequirement}
    />
  ) : (
    <SettingsPage
      vehicle={vehicle}
      vehicleTypeLabel={vehicleTypeLabel}
      openEditDialog={openEditDialog}
      openOdometerDialog={openOdometerDialog}
      resetGarage={resetGarage}
    />
  );

  return (
    <div className="garahe-page-background relative isolate min-h-screen text-[#252C29]">
      {/* Global Fixed Blurred Mesh Gradient (Never gets cut off across routes) */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="garahe-ambient-blob absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-[#244C3A]/18 blur-[95px] sm:h-[36rem] sm:w-[36rem]" />
        <div
          className="garahe-ambient-blob absolute -right-20 top-[14%] h-[26rem] w-[26rem] rounded-full bg-[#D88A35]/18 blur-[100px] sm:h-[34rem] sm:w-[34rem]"
          style={{ animationDelay: '-5s' }}
        />
        <div
          className="garahe-ambient-blob absolute -bottom-24 left-[32%] h-[26rem] w-[26rem] rounded-full bg-[#268451]/15 blur-[95px] sm:h-[32rem] sm:w-[32rem]"
          style={{ animationDelay: '-9s' }}
        />
        <div
          className="garahe-ambient-blob absolute bottom-[22%] right-[18%] h-[20rem] w-[20rem] rounded-full bg-[#E8D5B5]/35 blur-[85px]"
          style={{ animationDelay: '-12s' }}
        />
      </div>

      <GaraheNavigation
        overdueCount={counts.overdue}
        isMaintenanceActive={selectedRecord !== undefined}
      />
      <GaraheMainContent
        fullScreen={activeSection === 'overview' && componentDetailId === undefined}
        compactHeader={activeSection !== 'overview'}
        vehicle={vehicle}
        vehicles={vehicles}
        title={navigationTitle}
        feedback={feedback}
        pageError={pageError}
        onSelectVehicle={setSelectedVehicleId}
        onEditVehicle={openEditDialog}
        onDismissFeedback={dismissFeedback}
        onDismissPageError={dismissPageError}
      >
        {pageContent}
      </GaraheMainContent>
      <GarageDialogs vehicle={vehicle} componentRecords={componentRecords} actions={actions} />
    </div>
  );
}

export { GarageLayout };
