import { useCallback, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  Gauge,
  History,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import type { ServiceLog, UserVehicle } from '../../../domain/vehicle/models';
import type { ComponentRecord, ServiceLogChanges } from '../../../domain/vehicle/types';
import { AppDialog, ComponentIcon, EmptyState } from '../../../shared/components/garage/ui';
import { formatDate, formatKilometers, localDateValue } from '../../../domain/vehicle/utils';

type ExpenseFilter = 'all' | 'recorded' | 'missing';
type ServiceSort = 'newest' | 'oldest' | 'highest-cost' | 'lowest-cost';

interface ServiceHistoryTabProps {
  vehicle: UserVehicle;
  isLoading: boolean;
  serviceLogs: ServiceLog[];
  componentById: Map<number, ComponentRecord>;
  openServiceDialog: (componentId?: number) => void;
  openComponent: (record: ComponentRecord) => void;
  onUpdateServiceLog: (id: number, changes: ServiceLogChanges) => Promise<void>;
  onDeleteServiceLog: (id: number) => Promise<void>;
}

interface ServiceDateGroup {
  date: string;
  records: ServiceLog[];
}

const serviceCostFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 2,
});

const glassSurface =
  'border border-white/80 bg-white/48 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]';

function compareByDate(a: ServiceLog, b: ServiceLog) {
  return (
    a.date.localeCompare(b.date) ||
    a.odometerAtService - b.odometerAtService ||
    (a.id ?? 0) - (b.id ?? 0)
  );
}

function hasRecordedCost(log: ServiceLog): log is ServiceLog & { cost: number } {
  return typeof log.cost === 'number' && Number.isFinite(log.cost) && log.cost >= 0;
}

function getServiceName(log: ServiceLog, componentById: Map<number, ComponentRecord>) {
  return componentById.get(log.trackedComponentId)?.guide?.name ?? 'Maintenance item';
}

function groupByServiceDate(records: ServiceLog[]): ServiceDateGroup[] {
  const groups: ServiceDateGroup[] = [];

  for (const record of records) {
    const lastGroup = groups[groups.length - 1];
    if (lastGroup?.date === record.date) {
      lastGroup.records.push(record);
    } else {
      groups.push({ date: record.date, records: [record] });
    }
  }

  return groups;
}

function ServiceHistoryFilters({
  search,
  onSearchChange,
  componentFilter,
  onComponentFilterChange,
  components,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  expenseFilter,
  onExpenseFilterChange,
  sort,
  onSortChange,
  activeFilterCount,
  onClearFilters,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  componentFilter: string;
  onComponentFilterChange: (value: string) => void;
  components: ComponentRecord[];
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  expenseFilter: ExpenseFilter;
  onExpenseFilterChange: (value: ExpenseFilter) => void;
  sort: ServiceSort;
  onSortChange: (value: ServiceSort) => void;
  activeFilterCount: number;
  onClearFilters: () => void;
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const glassInputClass =
    'min-h-11 w-full rounded-xl border border-white/85 bg-white/70 px-3 text-xs font-semibold text-[#252C29] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-md outline-none transition placeholder:text-[#7D877F] focus:border-[#244C3A] focus:bg-white focus:ring-2 focus:ring-[#244C3A]/15 sm:text-sm';

  return (
    <section
      className={`${glassSurface} garahe-widget-enter rounded-[24px] p-3.5 sm:p-4`}
      style={{ animationDelay: '55ms' }}
      aria-label="Filter service history"
    >
      {/* Primary Row: Search + Sort + Filters Toggle */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search component or notes</span>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6C64]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search parts or service notes…"
            aria-label="Search component or notes"
            className={`${glassInputClass} pl-10`}
          />
        </label>

        <div className="flex items-center gap-2">
          <label className="min-w-0 flex-1 sm:w-40 sm:flex-none">
            <span className="sr-only">Sort service records</span>
            <select
              value={sort}
              onChange={(event) => onSortChange(event.target.value as ServiceSort)}
              aria-label="Sort service records"
              className={glassInputClass}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest-cost">Highest cost</option>
              <option value="lowest-cost">Lowest cost</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
            className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold backdrop-blur-md transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
              showAdvanced || activeFilterCount > 0
                ? 'border-[#244C3A]/30 bg-[#244C3A] text-white'
                : 'border-white/85 bg-white/70 text-[#303936] hover:bg-white'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1 tabular-nums text-[11px] font-extrabold text-white">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Collapsible Advanced Filters */}
      {showAdvanced && (
        <div className="mt-3 space-y-3 border-t border-[#244C3A]/10 pt-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label>
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                Component
              </span>
              <select
                value={componentFilter}
                onChange={(event) => onComponentFilterChange(event.target.value)}
                aria-label="Filter by component"
                className={glassInputClass}
              >
                <option value="all">All components</option>
                {components.map((record) => (
                  <option
                    key={record.tracked.id ?? record.tracked.guideId}
                    value={record.tracked.id}
                  >
                    {record.guide?.name ?? record.tracked.guideId}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                Cost status
              </span>
              <select
                value={expenseFilter}
                onChange={(event) =>
                  onExpenseFilterChange(event.target.value as ExpenseFilter)
                }
                aria-label="Filter by expense"
                className={glassInputClass}
              >
                <option value="all">All records</option>
                <option value="recorded">Cost recorded</option>
                <option value="missing">No cost recorded</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="relative">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                From date
              </span>
              <CalendarDays
                className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 text-[#5F6C64]"
                aria-hidden="true"
              />
              <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(event) => onDateFromChange(event.target.value)}
                aria-label="From date"
                className={`${glassInputClass} pl-9`}
              />
            </label>

            <label className="relative">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                Through date
              </span>
              <CalendarDays
                className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 text-[#5F6C64]"
                aria-hidden="true"
              />
              <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(event) => onDateToChange(event.target.value)}
                aria-label="Through date"
                className={`${glassInputClass} pl-9`}
              />
            </label>
          </div>

          {activeFilterCount > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-[#244C3A] transition hover:bg-white/70"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Reset filters
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function ServiceRecordButton({
  log,
  componentName,
  onClick,
}: {
  log: ServiceLog;
  componentName: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View ${componentName} service record from ${formatDate(log.date)}`}
      className={`${glassSurface} group relative flex w-full flex-col gap-3 rounded-[22px] p-4 text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-white/75 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] sm:flex-row sm:items-center sm:justify-between sm:p-4.5 motion-reduce:transform-none motion-reduce:transition-none`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <ComponentIcon name={componentName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="truncate text-sm font-extrabold text-[#252C29] sm:text-base">
              {componentName}
            </h4>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#5F6C64]">
            <span className="inline-flex items-center gap-1 tabular-nums font-semibold text-[#303936]">
              <Gauge className="h-3.5 w-3.5 text-[#244C3A]" aria-hidden="true" />
              {formatKilometers(log.odometerAtService)}
            </span>
            {log.notes?.trim() && (
              <span className="max-w-[240px] truncate text-[#66726A] sm:max-w-xs">
                {log.notes.trim()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-[#244C3A]/8 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
        <span
          className={`rounded-full border px-3 py-1 tabular-nums text-xs font-bold backdrop-blur-md ${
            hasRecordedCost(log)
              ? 'border-[#D88A35]/25 bg-[#FBF4E6]/85 text-[#805616]'
              : 'border-white/80 bg-white/60 text-[#66726A]'
          }`}
        >
          {hasRecordedCost(log)
            ? serviceCostFormatter.format(log.cost)
            : 'No cost saved'}
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full text-[#5F6C64] transition group-hover:translate-x-0.5 group-hover:text-[#244C3A]">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </button>
  );
}

export default function ServiceHistoryTab({
  vehicle,
  isLoading,
  serviceLogs,
  componentById,
  openServiceDialog,
  openComponent,
  onUpdateServiceLog,
  onDeleteServiceLog,
}: ServiceHistoryTabProps) {
  const [search, setSearch] = useState('');
  const [componentFilter, setComponentFilter] = useState('all');
  const [expenseFilter, setExpenseFilter] = useState<ExpenseFilter>('all');
  const [sort, setSort] = useState<ServiceSort>('newest');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedLog, setSelectedLog] = useState<ServiceLog | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [editDate, setEditDate] = useState('');
  const [editOdometer, setEditOdometer] = useState('');
  const [editCost, setEditCost] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [detailError, setDetailError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const componentOptions = useMemo(
    () =>
      [...componentById.values()].sort((a, b) =>
        (a.guide?.name ?? a.tracked.guideId).localeCompare(b.guide?.name ?? b.tracked.guideId)
      ),
    [componentById]
  );

  const sortedRecords = useMemo(() => {
    const records = [...serviceLogs];
    if (sort === 'newest') return records.sort((a, b) => compareByDate(b, a));
    if (sort === 'oldest') return records.sort(compareByDate);

    return records.sort((a, b) => {
      const aHasCost = hasRecordedCost(a);
      const bHasCost = hasRecordedCost(b);
      if (aHasCost !== bHasCost) return aHasCost ? -1 : 1;
      if (!aHasCost || !bHasCost) return compareByDate(b, a);
      const costOrder = sort === 'highest-cost' ? b.cost - a.cost : a.cost - b.cost;
      return costOrder || compareByDate(b, a);
    });
  }, [serviceLogs, sort]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return sortedRecords.filter((log) => {
      const componentName = getServiceName(log, componentById);
      const matchesSearch =
        !query ||
        componentName.toLocaleLowerCase().includes(query) ||
        (log.notes ?? '').toLocaleLowerCase().includes(query);
      const matchesComponent =
        componentFilter === 'all' || String(log.trackedComponentId) === componentFilter;
      const matchesDates =
        (!dateFrom || log.date >= dateFrom) && (!dateTo || log.date <= dateTo);
      const matchesExpense =
        expenseFilter === 'all' ||
        (expenseFilter === 'recorded' ? hasRecordedCost(log) : !hasRecordedCost(log));
      return matchesSearch && matchesComponent && matchesDates && matchesExpense;
    });
  }, [sortedRecords, search, componentById, componentFilter, dateFrom, dateTo, expenseFilter]);

  const dateGroups = useMemo(() => groupByServiceDate(filteredRecords), [filteredRecords]);
  const latestRecord = useMemo(
    () => [...serviceLogs].sort((a, b) => compareByDate(b, a))[0],
    [serviceLogs]
  );
  const recordedCosts = serviceLogs.filter(hasRecordedCost);
  const totalExpenses = recordedCosts.reduce((total, log) => total + log.cost, 0);
  const averageExpense =
    recordedCosts.length > 0 ? totalExpenses / recordedCosts.length : 0;

  const activeFilterCount =
    (componentFilter !== 'all' ? 1 : 0) +
    (expenseFilter !== 'all' ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0);

  const selectedComponent =
    selectedLog === null ? undefined : componentById.get(selectedLog.trackedComponentId);

  const closeDetails = useCallback(() => {
    setSelectedLog(null);
    setIsEditing(false);
    setConfirmingDelete(false);
    setDetailError(null);
  }, []);

  const clearFilters = () => {
    setSearch('');
    setComponentFilter('all');
    setExpenseFilter('all');
    setDateFrom('');
    setDateTo('');
    setSort('newest');
  };

  const beginEdit = () => {
    if (!selectedLog) return;
    setEditDate(selectedLog.date);
    setEditOdometer(String(selectedLog.odometerAtService));
    setEditCost(hasRecordedCost(selectedLog) ? String(selectedLog.cost) : '');
    setEditNotes(selectedLog.notes ?? '');
    setDetailError(null);
    setConfirmingDelete(false);
    setIsEditing(true);
  };

  const saveEditedRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDetailError(null);
    if (!selectedLog || selectedLog.id === undefined) {
      setDetailError('This service record cannot be updated because its local ID is missing.');
      return;
    }

    const odometerAtService = Number(editOdometer);
    const cost = editCost.trim() === '' ? undefined : Number(editCost);
    if (
      !editDate ||
      editDate > localDateValue() ||
      Number.isNaN(new Date(`${editDate}T00:00:00`).getTime())
    ) {
      setDetailError('Choose a valid service date that is not in the future.');
      return;
    }
    if (
      !Number.isSafeInteger(odometerAtService) ||
      odometerAtService < 0 ||
      odometerAtService > vehicle.currentOdometer
    ) {
      setDetailError(
        `Enter a whole-number service odometer between 0 and ${vehicle.currentOdometer.toLocaleString()} km.`
      );
      return;
    }
    if (cost !== undefined && (!Number.isFinite(cost) || cost < 0)) {
      setDetailError('Enter a valid service cost of 0 or more, or leave it blank.');
      return;
    }

    const changes: ServiceLogChanges = {
      date: editDate,
      odometerAtService,
      cost,
      notes: editNotes.trim() || undefined,
    };
    setIsSaving(true);
    try {
      await onUpdateServiceLog(selectedLog.id, changes);
      setSelectedLog({ ...selectedLog, ...changes });
      setIsEditing(false);
    } catch {
      setDetailError(
        'Could not update this service record. Your saved record was not changed; please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const deleteSelectedRecord = async () => {
    if (!selectedLog || selectedLog.id === undefined) {
      setDetailError('This service record cannot be deleted because its local ID is missing.');
      return;
    }

    setDetailError(null);
    setIsSaving(true);
    try {
      await onDeleteServiceLog(selectedLog.id);
      closeDetails();
    } catch {
      setDetailError(
        'Could not delete this service record. It is still saved; please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const selectRecord = (log: ServiceLog) => {
    setSelectedLog(log);
    setIsEditing(false);
    setConfirmingDelete(false);
    setDetailError(null);
  };

  const dialogInputClass =
    'min-h-12 w-full rounded-2xl border border-white/85 bg-white/75 px-4 text-sm font-medium text-[#252C29] shadow-[inset_0_1px_2px_rgba(24,48,36,0.04)] backdrop-blur-md outline-none transition focus:border-[#244C3A] focus:bg-white focus:ring-2 focus:ring-[#244C3A]/15';

  return (
    <div className="flex flex-col gap-4 pb-24 lg:grid lg:grid-cols-[minmax(330px,375px)_minmax(0,1fr)] lg:items-start lg:gap-5 lg:pb-6 xl:grid-cols-[minmax(350px,400px)_minmax(0,1fr)]">
      {/* 1. LEFT STICKY LOGBOOK HERO (Matches Dashboard & ComponentDetail) */}
      <aside className="garahe-widget-enter relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] p-5 text-white shadow-[0_24px_56px_-28px_rgba(16,42,30,0.82),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-6 lg:sticky lg:top-6 lg:min-h-[540px]">
        <div
          className="garahe-hero-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(168,207,178,0.3),transparent_52%),radial-gradient(circle_at_15%_88%,rgba(216,138,53,0.24),transparent_48%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D8C393]" aria-hidden="true" />
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/90">
                  Digital logbook
                </span>
              </div>
              <h2 className="mt-2.5 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
                {vehicle.name}
              </h2>
              <p className="mt-1 text-xs font-medium text-white/75">
                {isLoading
                  ? 'Loading service records…'
                  : `${serviceLogs.length} saved ${serviceLogs.length === 1 ? 'entry' : 'entries'} · ${formatKilometers(vehicle.currentOdometer)}`}
              </p>
            </div>

            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-[#F2DCAA] backdrop-blur-md">
              <History className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          {/* Primary Spend Highlight */}
          <div className="rounded-2xl border border-white/18 bg-black/20 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-white/70">
                <CircleDollarSign className="h-4 w-4 text-[#D8C393]" aria-hidden="true" />
                Total maintenance spend
              </p>
              <span className="rounded-full bg-white/12 px-2 py-0.5 tabular-nums text-[10px] font-bold text-[#F2DCAA]">
                {recordedCosts.length} costed
              </span>
            </div>
            <p className="mt-2 tabular-nums text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {isLoading ? '—' : serviceCostFormatter.format(totalExpenses)}
            </p>
            <p className="mt-1 tabular-nums text-xs font-medium text-white/70">
              {recordedCosts.length > 0
                ? `Avg ${serviceCostFormatter.format(averageExpense)} per costed service`
                : 'Add optional costs when logging a service'}
            </p>
          </div>

          {/* 2-Column Stat Strip */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-white/18 bg-white/10 px-3.5 py-3 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/65">
                Total logs
              </p>
              <p className="mt-1 tabular-nums text-xl font-extrabold text-white">
                {isLoading ? '—' : serviceLogs.length}
              </p>
            </div>

            <div className="rounded-2xl border border-white/18 bg-white/10 px-3.5 py-3 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/65">
                Latest entry
              </p>
              <p className="mt-1 truncate text-sm font-extrabold text-[#F2DCAA]">
                {latestRecord ? getServiceName(latestRecord, componentById) : 'None yet'}
              </p>
              {latestRecord && (
                <p className="mt-0.5 truncate tabular-nums text-[11px] text-white/70">
                  {formatDate(latestRecord.date)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Pinned Primary CTA */}
        <div className="relative z-10 mt-6 pt-2">
          <button
            type="button"
            onClick={() => openServiceDialog()}
            disabled={isLoading}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white px-5 text-sm font-extrabold text-[#244C3A] shadow-md transition hover:bg-[#F2F6F3] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            Log Service
          </button>
        </div>
      </aside>

      {/* 2. RIGHT COLUMN: FILTERS + EDITORIAL TIMELINE */}
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
              Service timeline
            </p>
            <h3 className="mt-0.5 text-xl font-extrabold tracking-tight text-[#252C29]">
              Recorded work
            </h3>
          </div>
          <p className="rounded-full border border-white/80 bg-white/55 px-3 py-1 tabular-nums text-xs font-bold text-[#4E5A53] backdrop-blur-md">
            {isLoading
              ? 'Loading…'
              : `${filteredRecords.length} of ${serviceLogs.length}`}
          </p>
        </div>

        <ServiceHistoryFilters
          search={search}
          onSearchChange={setSearch}
          componentFilter={componentFilter}
          onComponentFilterChange={setComponentFilter}
          components={componentOptions}
          dateFrom={dateFrom}
          onDateFromChange={setDateFrom}
          dateTo={dateTo}
          onDateToChange={setDateTo}
          expenseFilter={expenseFilter}
          onExpenseFilterChange={setExpenseFilter}
          sort={sort}
          onSortChange={setSort}
          activeFilterCount={activeFilterCount}
          onClearFilters={clearFilters}
        />

        <section aria-label="Service records timeline" aria-live="polite">
          {isLoading ? (
            <div
              className={`${glassSurface} rounded-[24px] px-5 py-12 text-center text-sm font-medium text-[#5F6C64]`}
              role="status"
            >
              Loading your service log…
            </div>
          ) : serviceLogs.length === 0 ? (
            <EmptyState
              icon={History}
              title="Your logbook starts here"
              detail="Save a service record to keep dates, mileage, and costs together with this vehicle."
              action={
                <button
                  type="button"
                  onClick={() => openServiceDialog()}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#244C3A] px-4 text-xs font-bold text-white transition hover:bg-[#1B3C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                >
                  <Wrench className="h-4 w-4" aria-hidden="true" />
                  Log your first service
                </button>
              }
            />
          ) : filteredRecords.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No service records match"
              detail="Try changing your search or filters to find another entry in this vehicle’s logbook."
              action={
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#244C3A] px-4 text-xs font-bold text-white transition hover:bg-[#1B3C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <div className="space-y-5">
              {dateGroups.map((group, groupIndex) => (
                <section
                  key={`${group.date}-${groupIndex}`}
                  style={{ animationDelay: `${Math.min(groupIndex * 55, 280)}ms` }}
                  className="garahe-widget-enter grid gap-2.5 md:grid-cols-[132px_minmax(0,1fr)] md:gap-4"
                >
                  {/* Date Column */}
                  <div className="flex items-center gap-2.5 px-1 md:block md:pt-2">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/85 bg-white/70 text-[#244C3A] shadow-xs backdrop-blur-md md:mb-2">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="text-sm font-extrabold text-[#252C29]">
                        <time dateTime={group.date}>{formatDate(group.date)}</time>
                      </h4>
                      <p className="text-[11px] font-semibold text-[#5F6C64]">
                        {group.records.length}{' '}
                        {group.records.length === 1 ? 'service' : 'services'}
                      </p>
                    </div>
                  </div>

                  {/* Timeline Cards */}
                  <div className="relative space-y-2.5 md:border-l-2 md:border-[#244C3A]/12 md:pl-4">
                    {group.records.map((log) => (
                      <ServiceRecordButton
                        key={
                          log.id ??
                          `${log.trackedComponentId}-${log.date}-${log.odometerAtService}`
                        }
                        log={log}
                        componentName={getServiceName(log, componentById)}
                        onClick={() => selectRecord(log)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 3. FROSTED RECORD DETAIL / EDIT DIALOG */}
      {selectedLog && (
        <AppDialog
          title={isEditing ? 'Edit service record' : 'Service record'}
          description={
            isEditing
              ? 'Correct the saved service details for this vehicle.'
              : 'Review the work saved in your vehicle logbook.'
          }
          onClose={closeDetails}
        >
          {isEditing ? (
            <form onSubmit={saveEditedRecord} className="space-y-4">
              <div className="rounded-2xl border border-white/85 bg-white/60 px-4 py-3 backdrop-blur-md">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                  Maintenance item
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#252C29]">
                  {getServiceName(selectedLog, componentById)}
                </p>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#3D4942]">
                  Service date
                </span>
                <input
                  type="date"
                  value={editDate}
                  max={localDateValue()}
                  onChange={(event) => setEditDate(event.target.value)}
                  required
                  className={dialogInputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#3D4942]">
                  Odometer at service (km)
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={vehicle.currentOdometer}
                  step={1}
                  value={editOdometer}
                  onChange={(event) => setEditOdometer(event.target.value)}
                  required
                  className={dialogInputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#3D4942]">
                  Service cost (PHP) · optional
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={editCost}
                  onChange={(event) => setEditCost(event.target.value)}
                  className={dialogInputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#3D4942]">
                  Notes · optional
                </span>
                <textarea
                  value={editNotes}
                  onChange={(event) => setEditNotes(event.target.value)}
                  maxLength={1000}
                  rows={3}
                  className="w-full resize-y rounded-2xl border border-white/85 bg-white/75 px-4 py-3 text-sm font-medium text-[#252C29] backdrop-blur-md outline-none transition focus:border-[#244C3A] focus:bg-white focus:ring-2 focus:ring-[#244C3A]/15"
                />
              </label>

              {detailError && (
                <p
                  role="alert"
                  className="rounded-2xl border border-[#CC4B45]/25 bg-[#FCE5E2]/80 px-4 py-3 text-sm font-medium text-[#963D37]"
                >
                  {detailError}
                </p>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setDetailError(null);
                  }}
                  className="min-h-12 flex-1 rounded-2xl border border-white/85 bg-white/70 px-4 text-sm font-bold text-[#4E5A53] transition hover:bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="min-h-12 flex-1 rounded-2xl bg-[#244C3A] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#1B3C2D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-white/85 bg-white/60 p-4 backdrop-blur-md">
                <ComponentIcon name={getServiceName(selectedLog, componentById)} />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                    Maintenance item
                  </p>
                  <h3 className="mt-0.5 text-base font-extrabold text-[#252C29]">
                    {getServiceName(selectedLog, componentById)}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-[#5F6C64]">
                    {vehicle.name}
                    {vehicle.manufacturer ? ` · ${vehicle.manufacturer}` : ''}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-3 gap-2">
                <div className="rounded-2xl border border-white/85 bg-white/55 p-3">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                    Date
                  </dt>
                  <dd className="mt-1 text-xs font-extrabold text-[#252C29] sm:text-sm">
                    {formatDate(selectedLog.date)}
                  </dd>
                </div>

                <div className="rounded-2xl border border-white/85 bg-white/55 p-3">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                    Odometer
                  </dt>
                  <dd className="mt-1 tabular-nums text-xs font-extrabold text-[#252C29] sm:text-sm">
                    {formatKilometers(selectedLog.odometerAtService)}
                  </dd>
                </div>

                <div className="rounded-2xl border border-white/85 bg-white/55 p-3">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-[#5F6C64]">
                    Cost
                  </dt>
                  <dd className="mt-1 tabular-nums text-xs font-extrabold text-[#244C3A] sm:text-sm">
                    {hasRecordedCost(selectedLog)
                      ? serviceCostFormatter.format(selectedLog.cost)
                      : '—'}
                  </dd>
                </div>
              </dl>

              <div className="rounded-2xl border border-white/85 bg-white/55 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5F6C64]">
                  Service notes
                </p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#303936]">
                  {selectedLog.notes?.trim() || 'No notes were added to this record.'}
                </p>
              </div>

              {confirmingDelete ? (
                <div className="rounded-2xl border border-[#CC4B45]/30 bg-[#FCE5E2]/80 p-4 backdrop-blur-md">
                  <p className="text-sm font-extrabold text-[#823832]">
                    Delete this service record?
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#8E4B46]">
                    This removes the entry from this browser and updates the component’s latest service details.
                  </p>
                  {detailError && (
                    <p role="alert" className="mt-3 text-xs font-semibold text-[#963D37]">
                      {detailError}
                    </p>
                  )}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmingDelete(false);
                        setDetailError(null);
                      }}
                      className="min-h-11 flex-1 rounded-xl bg-white/85 px-3 text-xs font-bold text-[#4E5A53] transition hover:bg-white"
                    >
                      Keep record
                    </button>
                    <button
                      type="button"
                      onClick={deleteSelectedRecord}
                      disabled={isSaving}
                      className="min-h-11 flex-1 rounded-xl bg-[#A53F39] px-3 text-xs font-bold text-white transition hover:bg-[#8E3530] disabled:opacity-50"
                    >
                      {isSaving ? 'Deleting…' : 'Delete record'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={beginEdit}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#244C3A] px-4 text-xs font-bold text-white transition hover:bg-[#1B3C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit record
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingDelete(true);
                      setDetailError(null);
                    }}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border border-[#CC4B45]/30 bg-[#FCE5E2]/60 px-4 text-xs font-bold text-[#A53F39] transition hover:bg-[#FCE5E2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CC4B45]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                  {selectedComponent && (
                    <button
                      type="button"
                      onClick={() => {
                        closeDetails();
                        openComponent(selectedComponent);
                      }}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-white/85 bg-white/70 px-4 text-xs font-bold text-[#244C3A] transition hover:bg-white"
                    >
                      View component details
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  {detailError && (
                    <p
                      role="alert"
                      className="w-full rounded-2xl bg-[#FCE5E2]/80 px-4 py-3 text-sm text-[#963D37]"
                    >
                      {detailError}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </AppDialog>
      )}
    </div>
  );
}