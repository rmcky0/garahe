import type { HealthStatus, LtoWindowStatus } from './models';
import type { ComponentHealth } from './types';

const MONTH_INDEX_BY_LAST_DIGIT = [9, 0, 1, 2, 3, 4, 5, 6, 7, 8];
const WEEK_RANGES = [
  { week: 'Week 1 (1–7)', number: 1, start: 1, end: 7 },
  { week: 'Week 2 (8–14)', number: 2, start: 8, end: 14 },
  { week: 'Week 3 (15–21)', number: 3, start: 15, end: 21 },
  { week: 'Week 4 (22–end)', number: 4, start: 22, end: 31 },
];

export interface LtoSchedule {
  month: string;
  week: string;
  weekNumber: number;
  year: number;
  startDate: Date;
  endDate: Date;
  status: LtoWindowStatus;
  daysUntilStart: number;
  daysRemainingInWindow: number;
}

function dayDifference(from: Date, to: Date) {
  const fromUtc = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toUtc = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function getLtoSchedule(plateNumber: string, referenceDate = new Date()): LtoSchedule | null {
  const plate = plateNumber.trim().toUpperCase();
  const digitSuffix = plate.match(/\d+$/)?.[0];
  if (!/^[A-Z0-9 -]+$/.test(plate) || !/[A-Z]/.test(plate) || !digitSuffix || digitSuffix.length < 3) {
    return null;
  }

  const lastDigit = Number(digitSuffix[digitSuffix.length - 1]);
  const secondLastDigit = Number(digitSuffix[digitSuffix.length - 2]);
  const monthIndex = MONTH_INDEX_BY_LAST_DIGIT[lastDigit];
  const month = new Intl.DateTimeFormat('en-PH', { month: 'long' }).format(new Date(2000, monthIndex, 1));
  const weekRange = secondLastDigit === 0 || secondLastDigit === 9
    ? WEEK_RANGES[3]
    : secondLastDigit <= 3
      ? WEEK_RANGES[0]
      : secondLastDigit <= 6
        ? WEEK_RANGES[1]
        : WEEK_RANGES[2];
  const today = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  let year = today.getFullYear();
  let startDate = new Date(year, monthIndex, weekRange.start);
  let endDate = new Date(year, monthIndex, Math.min(weekRange.end, new Date(year, monthIndex + 1, 0).getDate()));
  let status: LtoWindowStatus;

  if (today > endDate) {
    year += 1;
    startDate = new Date(year, monthIndex, weekRange.start);
    endDate = new Date(year, monthIndex, Math.min(weekRange.end, new Date(year, monthIndex + 1, 0).getDate()));
    status = 'past_due';
  } else if (today >= startDate) {
    status = 'within_window';
  } else {
    status = 'upcoming';
  }

  return {
    month,
    week: weekRange.week,
    weekNumber: weekRange.number,
    year,
    startDate,
    endDate,
    status,
    daysUntilStart: Math.max(0, dayDifference(today, startDate)),
    daysRemainingInWindow: Math.max(0, dayDifference(today, endDate)),
  };
}

export function calculateComponentHealth(
  currentOdo: number,
  lastServicedOdo: number,
  intervalKm: number,
  weeklyDistanceKm: number
): ComponentHealth {
  const nextDueOdo = lastServicedOdo + intervalKm;
  const remainingKm = nextDueOdo - currentOdo;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((currentOdo - lastServicedOdo) / intervalKm) * 100))
  );

  const safeWeeklyKm = weeklyDistanceKm > 0 ? weeklyDistanceKm : 50;
  const estimatedDaysLeft = Math.round((remainingKm / safeWeeklyKm) * 7);

  const estimatedDueDate = new Date();
  estimatedDueDate.setDate(estimatedDueDate.getDate() + estimatedDaysLeft);

  let status: HealthStatus = 'good';
  if (remainingKm <= 0) status = 'overdue';
  else if (remainingKm <= 300 || estimatedDaysLeft <= 14) status = 'due_soon';

  return {
    nextDueOdo,
    remainingKm,
    progressPercent,
    estimatedDaysLeft,
    estimatedDueDate: estimatedDueDate.toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    status,
  };
}
