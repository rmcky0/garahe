import {
  BookOpen,
  CalendarDays,
  Gauge,
  History,
  Settings,
  Wrench,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import TireIcon from '../brand/TireIcon';

const navigationItems: Array<{
  label: string;
  mobileLabel: string;
  path: string;
  icon: typeof Gauge;
  hasOverdueCount?: boolean;
}> = [
  { label: 'My garage', mobileLabel: 'Garage', path: '/dashboard', icon: Gauge },
  { label: 'Maintenance', mobileLabel: 'Care', path: '/maintenance', icon: Wrench, hasOverdueCount: true },
  { label: 'Service history', mobileLabel: 'Service', path: '/service', icon: History },
  { label: 'Guides', mobileLabel: 'Guides', path: '/guide', icon: BookOpen },
  { label: 'Registration', mobileLabel: 'LTO', path: '/registration', icon: CalendarDays },
  { label: 'Settings', mobileLabel: 'Settings', path: '/settings', icon: Settings },
];

interface GaraheNavigationProps {
  overdueCount: number;
  isMaintenanceActive: boolean;
}

export default function GaraheNavigation({
  overdueCount,
  isMaintenanceActive,
}: GaraheNavigationProps) {
  return (
    <>
      {/* Desktop Floating Glass Dock */}
      <aside className="garahe-glass-surface fixed left-4 top-1/2 z-40 hidden max-h-[calc(100vh-2rem)] -translate-y-1/2 flex-col items-center rounded-[30px] border border-white/75 bg-gradient-to-b from-white/62 via-white/44 to-white/36 px-2.5 py-3 shadow-[0_22px_54px_-24px_rgba(20,46,34,0.34),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.35)] backdrop-blur-2xl backdrop-saturate-[180%] lg:flex">
        <Link
          to="/"
          aria-label="Garahe home"
          title="Garahe home"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#244C3A]/92 text-white shadow-[0_12px_26px_-10px_rgba(24,56,42,0.8),inset_0_1px_1px_rgba(255,255,255,0.35)] backdrop-blur-md transition duration-200 hover:scale-[1.04] hover:bg-[#1B3C2D] active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2"
        >
          <TireIcon className="h-6 w-6" />
        </Link>

        <div
          className="my-3 h-px w-7 bg-gradient-to-r from-transparent via-[#244C3A]/20 to-transparent"
          aria-hidden="true"
        />

        <nav className="flex flex-col gap-1.5" aria-label="Garage navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                aria-label={item.label}
                className={({ isActive }) => {
                  const active = isActive || (item.hasOverdueCount && isMaintenanceActive);
                  return `group relative flex h-12 w-12 items-center justify-center rounded-full transition duration-200 active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
                    active
                      ? 'border border-white/95 bg-white/82 text-[#244C3A] shadow-[0_10px_22px_-12px_rgba(24,56,42,0.48),inset_0_1px_1px_rgba(255,255,255,1)]'
                      : 'border border-transparent text-[#55635A] hover:border-white/65 hover:bg-white/50 hover:text-[#244C3A] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
                  }`;
                }}
              >
                <Icon className="h-[19px] w-[19px] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none" aria-hidden="true" />

                {item.hasOverdueCount && overdueCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B84A43] px-1 text-[8px] font-bold leading-none text-white shadow-xs ring-2 ring-white/90">
                    {overdueCount}
                  </span>
                )}

                {/* Frosted Glass Hover Tooltip */}
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded-xl border border-white/80 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#252C29] opacity-0 shadow-[0_10px_24px_-12px_rgba(20,46,34,0.35),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
                >
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Floating Home Mark */}
      <Link
        to="/"
        aria-label="Garahe home"
        title="Garahe home"
        className="fixed right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[#244C3A]/10 bg-white/10 text-[#244C3A]/70 opacity-20 shadow-[0_8px_20px_-14px_rgba(24,56,42,0.3)] backdrop-blur-md transition-[opacity,background-color,color] duration-300 hover:border-white/75 hover:bg-[#244C3A]/90 hover:text-white hover:opacity-100 active:bg-[#244C3A]/90 active:text-white active:opacity-100 motion-reduce:transition-none focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] lg:hidden"
      >
        <TireIcon className="h-5 w-5" />
      </Link>

      {/* Mobile Floating Glass Bottom Dock */}
      <nav
        className="garahe-glass-surface fixed inset-x-3 bottom-3 z-40 rounded-[28px] border border-white/80 bg-gradient-to-b from-white/68 to-white/48 px-1.5 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_20px_48px_-20px_rgba(20,46,34,0.36),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(255,255,255,0.35)] backdrop-blur-2xl backdrop-saturate-[180%] lg:hidden"
        aria-label="Garage navigation"
      >
        <div className="mx-auto grid max-w-xl grid-cols-6 gap-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/dashboard'}
                className={({ isActive }) => {
                  const active = isActive || (item.hasOverdueCount && isMaintenanceActive);
                  return `relative flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[20px] px-0.5 text-[8px] font-semibold leading-tight transition duration-200 active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] ${
                    active
                      ? 'border border-white/90 bg-white/80 text-[#244C3A] shadow-[0_6px_16px_-8px_rgba(24,56,42,0.35),inset_0_1px_1px_rgba(255,255,255,1)]'
                      : 'border border-transparent text-[#5F6C64] hover:bg-white/45 hover:text-[#252C29]'
                  }`;
                }}
              >
                <span className="relative">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  {item.hasOverdueCount && overdueCount > 0 && (
                    <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#B84A43] px-0.5 text-[7px] font-bold leading-none text-white ring-1 ring-white/90">
                      {overdueCount}
                    </span>
                  )}
                </span>
                <span className="w-full truncate text-center">{item.mobileLabel}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}