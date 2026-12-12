import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, CircleAlert, Pencil, X } from 'lucide-react';
import type { UserVehicle } from '../../../domain/vehicle/models';

interface FloatingToastProps {
  message: string;
  variant: 'success' | 'error';
  duration: number;
  onDismiss: () => void;
}

function FloatingToast({ message, variant, duration, onDismiss }: FloatingToastProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const hasStartedExit = useRef(false);
  const exitTimer = useRef<number | null>(null);
  const dismissTimer = useRef<number | null>(null);
  const isSuccess = variant === 'success';
  const Icon = isSuccess ? Check : CircleAlert;

  const startExit = useCallback(() => {
    if (hasStartedExit.current) return;
    hasStartedExit.current = true;
    setIsLeaving(true);
    dismissTimer.current = window.setTimeout(onDismiss, 260);
  }, [onDismiss]);

  useEffect(() => {
    exitTimer.current = window.setTimeout(startExit, duration);
    return () => {
      if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
      if (dismissTimer.current !== null) window.clearTimeout(dismissTimer.current);
    };
  }, [duration, startExit]);

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`garahe-toast-enter pointer-events-auto flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-xs font-medium shadow-[0_12px_32px_-12px_rgba(24,56,42,0.2),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-150 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isSuccess
          ? 'border-white/80 bg-white/65 text-[#24543A]'
          : 'border-rose-200/75 bg-white/70 text-[#963D37] shadow-[0_12px_32px_-12px_rgba(110,40,36,0.2),inset_0_1px_1px_rgba(255,255,255,0.95)]'
      } ${
        isLeaving
          ? 'translate-x-5 scale-[0.98] opacity-0'
          : 'translate-x-0 scale-100 opacity-100'
      }`}
    >
      <span
        className={`garahe-toast-icon-enter mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
          isSuccess
            ? 'border-emerald-700/10 bg-emerald-700/10'
            : 'border-rose-700/10 bg-rose-700/10'
        }`}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <span className="flex-1 pt-1">{message}</span>
      <button
        type="button"
        onClick={startExit}
        aria-label={isSuccess ? 'Dismiss confirmation' : 'Dismiss error'}
        className={`rounded-full p-1 transition duration-200 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 ${
          isSuccess
            ? 'text-[#53715E] hover:bg-white/70 focus-visible:ring-[#244C3A]'
            : 'text-[#8F514B] hover:bg-white/70 focus-visible:ring-[#963D37]'
        }`}
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

interface GaraheMainContentProps {
  children: ReactNode;
  fullScreen?: boolean;
  compactHeader?: boolean;
  vehicle: UserVehicle;
  vehicles: UserVehicle[];
  title: string;
  feedback: string | null;
  pageError: string | null;
  onSelectVehicle: (vehicleId: number) => void;
  onEditVehicle: () => void;
  onDismissFeedback: () => void;
  onDismissPageError: () => void;
}

export default function GaraheMainContent({
  children,
  fullScreen = false,
  compactHeader: compactHeaderProp = false,
  vehicle,
  vehicles,
  title,
  feedback,
  pageError,
  onSelectVehicle,
  onEditVehicle,
  onDismissFeedback,
  onDismissPageError,
}: GaraheMainContentProps) {
  const useCompactHeader = fullScreen || compactHeaderProp;
  const frameClass = fullScreen
    ? 'h-dvh overflow-hidden'
    : 'min-h-screen';
  const mainClass = fullScreen
    ? 'h-full w-full min-w-0 overflow-hidden px-3 pt-3 pb-24 lg:px-8 lg:py-6'
    : compactHeaderProp
      ? 'w-full min-w-0 px-3 pb-28 pt-3 sm:px-7 sm:pt-3 lg:px-8 lg:pb-12 lg:pt-6'
    : 'w-full min-w-0 px-4 pb-28 pt-6 sm:px-7 sm:pt-8 lg:px-10 lg:pb-12 lg:pt-9';

  return (
    <div className={`${frameClass} min-w-0 lg:pl-28`}>
      <main className={mainClass}>
        <div className={`w-full min-w-0 ${fullScreen ? 'flex h-full min-h-0 flex-col' : ''}`}>
          <header className={`flex shrink-0 items-center justify-between gap-3 pr-12 lg:pr-0 ${useCompactHeader ? 'mb-3' : 'mb-6 sm:mb-8'}`}>
            <div className="min-w-0">
              <h1 className={`font-bold tracking-tight text-[#252C29] ${useCompactHeader ? 'text-xl sm:text-2xl lg:text-3xl' : 'text-2xl sm:text-3xl'}`}>
                {title}
              </h1>
            </div>
            {!fullScreen && (
              <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
                {vehicles.length > 1 && (
                  <label className="flex items-center gap-2 rounded-xl border border-[#DDE3DC] bg-white px-3 py-2 text-xs text-[#59645D]">
                    <span className="sr-only">Select vehicle</span>
                    <select
                      aria-label="Select vehicle"
                      value={vehicle.id ?? ''}
                      onChange={(event) => onSelectVehicle(Number(event.target.value))}
                      className="max-w-20 bg-transparent text-[10px] font-semibold outline-none sm:max-w-32 lg:max-w-44 lg:text-xs"
                    >
                      {vehicles.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </select>
                  </label>
                )}
                <button
                  type="button"
                  onClick={onEditVehicle}
                  aria-label="Edit vehicle details"
                  title="Edit vehicle details"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/75 bg-white/50 text-[#3F4D44] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition hover:bg-white/80 active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
            </header>

          <div className={fullScreen ? 'min-h-0 flex-1' : ''}>{children}</div>
        </div>
      </main>
      {(feedback || pageError) && (
        <div className="pointer-events-none fixed inset-x-3 bottom-24 z-[60] flex flex-col items-end gap-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[26rem]">
          {feedback && (
            <FloatingToast
              key={`success-${feedback}`}
              message={feedback}
              variant="success"
              duration={5000}
              onDismiss={onDismissFeedback}
            />
          )}
          {pageError && (
            <FloatingToast
              key={`error-${pageError}`}
              message={pageError}
              variant="error"
              duration={8000}
              onDismiss={onDismissPageError}
            />
          )}
        </div>
      )}
    </div>
  );
}
