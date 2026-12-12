import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bike,
  BookOpen,
  CalendarDays,
  Car,
  Check,
  ChevronRight,
  CircleAlert,
  Download,
  Gauge,
  HardDrive,
  History,
  Menu,
  Power,
  RotateCcw,
  TriangleAlert,
  Wrench,
  X,
} from 'lucide-react';
import { PARTS_CATALOG } from '../../shared/data/partsCatalog';
import { VEHICLE_CATALOG } from '../../shared/data/vehicleModels';
import TireIcon from '../../shared/components/brand/TireIcon';
import './LandingPage.css';
import { IgnitionIntro } from './IgnitionIntro';

const copyrightYear = new Date().getFullYear();

interface LandingPageProps {
  onGetStarted: () => void;
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

const glassSurface =
  'border border-white/80 bg-white/48 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(24,48,36,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]';

function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      const frame = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className={`transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } motion-reduce:translate-y-0 motion-reduce:opacity-100 ${className}`}
      style={{ transitionDelay: isVisible ? `${delay}ms` : '0ms' }}
    >
      {children}
    </div>
  );
}

const navigationLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
];

const demoBike = VEHICLE_CATALOG.find((vehicle) => vehicle.id === 'yamaha-aerox');
const demoCar = VEHICLE_CATALOG.find((vehicle) => vehicle.id === 'toyota-vios');
const engineOilGuide = PARTS_CATALOG.find((part) => part.id === 'moto_engine_oil');
const beltGuide = PARTS_CATALOG.find((part) => part.id === 'moto_cvt_belt');
const oilIssue = engineOilGuide?.commonIssues[0];

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const [showIntro, setShowIntro] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [previewType, setPreviewType] = useState<'motorcycle' | 'car'>('motorcycle');
  const previewVehicle = previewType === 'motorcycle' ? demoBike : demoCar;

  const startOnboarding = () => {
    setIsMenuOpen(false);
    onGetStarted();
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      {showIntro && <IgnitionIntro onComplete={() => setShowIntro(false)} />}

      <div className="garahe-page-background relative isolate min-h-screen overflow-x-clip text-[#252C29]">
        {/* Global Fixed Blurred Mesh Gradient */}
        <div
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <div className="garahe-ambient-blob absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-[#244C3A]/18 blur-[95px] sm:h-[38rem] sm:w-[38rem]" />
          <div
            className="garahe-ambient-blob absolute -right-20 top-[14%] h-[26rem] w-[26rem] rounded-full bg-[#D88A35]/18 blur-[100px] sm:h-[34rem] sm:w-[34rem]"
            style={{ animationDelay: '-5s' }}
          />
          <div
            className="garahe-ambient-blob absolute -bottom-24 left-[30%] h-[26rem] w-[26rem] rounded-full bg-[#268451]/15 blur-[95px] sm:h-[32rem] sm:w-[32rem]"
            style={{ animationDelay: '-9s' }}
          />
        </div>

        {/* FROSTED GLASS STICKY HEADER */}
        <header className="sticky top-0 z-40 border-b border-white/75 bg-white/55 backdrop-blur-2xl backdrop-saturate-[165%]">
          <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 sm:px-7 lg:px-10">
            <a href="#home" className="group flex items-center gap-3" aria-label="Garahe home">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-[#244C3A] text-white shadow-[0_10px_22px_-10px_rgba(24,56,42,0.75)] transition-transform group-hover:-rotate-6">
                <TireIcon className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-lg font-extrabold leading-none tracking-tight text-[#252C29]">
                  Garahe
                </span>
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#5F6C64]">
                  Your digital garage
                </span>
              </span>
            </a>

            <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
              {navigationLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-semibold text-[#4E5A53] transition-colors hover:text-[#244C3A]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={startOnboarding}
                className="garahe-primary-button inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#244C3A] px-5 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgba(24,56,42,0.75)] transition hover:bg-[#1D3E2F] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2"
              >
                Get started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>

            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/85 bg-white/70 text-[#244C3A] backdrop-blur-md md:hidden"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {isMenuOpen && (
            <nav
              id="mobile-navigation"
              className="border-t border-white/75 bg-white/80 px-4 py-4 backdrop-blur-2xl md:hidden"
              aria-label="Mobile navigation"
            >
              <div className="mx-auto flex max-w-7xl flex-col gap-1">
                {navigationLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className="flex min-h-12 items-center justify-between rounded-2xl px-3.5 text-sm font-bold text-[#303936] hover:bg-white/80"
                  >
                    {link.label}
                    <ChevronRight className="h-4 w-4 text-[#5F6C64]" aria-hidden="true" />
                  </a>
                ))}
                <button
                  type="button"
                  onClick={startOnboarding}
                  className="garahe-primary-button mt-2 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#244C3A] px-4 text-sm font-bold text-white"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </header>

        <main>
          {/* 1. HERO SECTION */}
          <section id="home" className="relative scroll-mt-24">
            <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-7 sm:pb-20 sm:pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:px-10 lg:pb-24 lg:pt-16">
              <Reveal className="relative z-10 max-w-2xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/60 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#4E5A53] backdrop-blur-xl">
                  <span className="h-2 w-2 rounded-full bg-[#D88A35]" />
                  For the road ahead
                </p>

                <h1 className="mt-5 text-[clamp(3rem,7vw,5.4rem)] font-black leading-[0.94] tracking-[-0.04em] text-[#252C29]">
                  Keep every
                  <br />
                  ride <span className="italic text-[#244C3A]">ready.</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed font-medium text-[#526057] sm:text-lg">
                  A calmer, offline-first cockpit for your motorcycle, scooter, or car. Track
                  intervals, service history, custom plates, and care guides in one place.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={startOnboarding}
                    className="garahe-primary-button inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#244C3A] px-7 text-sm font-extrabold text-white shadow-[0_16px_34px_-14px_rgba(24,56,42,0.75)] transition hover:-translate-y-0.5 hover:bg-[#1D3E2F] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2 motion-reduce:transform-none"
                  >
                    Build my garage
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <a
                    href="#features"
                    className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-white/85 bg-white/55 px-6 text-sm font-bold text-[#252C29] backdrop-blur-xl transition hover:bg-white/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A]"
                  >
                    Explore features
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#5F6C64]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#268451]" aria-hidden="true" />
                    No account needed
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#268451]" aria-hidden="true" />
                    100% offline in your browser
                  </span>
                </div>
              </Reveal>

              {/* Interactive Frosted Garage Preview */}
              <Reveal delay={120} className="relative mx-auto w-full max-w-[660px] lg:max-w-none">
                <div className="relative overflow-hidden rounded-[32px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#152F23] p-4 text-white shadow-[0_32px_70px_-34px_rgba(16,42,30,0.85),inset_0_1px_0_rgba(255,255,255,0.28)] sm:p-6">
                  <div
                    className="garahe-hero-spotlight pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(168,207,178,0.34),transparent_52%),radial-gradient(circle_at_15%_85%,rgba(216,138,53,0.26),transparent_48%)]"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D8C393]">
                        Live cockpit preview
                      </p>
                      <p className="mt-0.5 text-xs text-white/70">Switch between 2-wheel &amp; 4-wheel</p>
                    </div>

                    <div
                      className="flex rounded-full border border-white/20 bg-black/25 p-1 backdrop-blur-md"
                      aria-label="Preview vehicle type"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewType('motorcycle')}
                        aria-pressed={previewType === 'motorcycle'}
                        className={`flex h-9 w-10 items-center justify-center rounded-full transition ${
                          previewType === 'motorcycle'
                            ? 'bg-white text-[#244C3A] shadow-sm'
                            : 'text-white/75 hover:text-white'
                        }`}
                        aria-label="Show motorcycle preview"
                      >
                        <Bike className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewType('car')}
                        aria-pressed={previewType === 'car'}
                        className={`flex h-9 w-10 items-center justify-center rounded-full transition ${
                          previewType === 'car'
                            ? 'bg-white text-[#244C3A] shadow-sm'
                            : 'text-white/75 hover:text-white'
                        }`}
                        aria-label="Show car preview"
                      >
                        <Car className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Frosted Vehicle Stage */}
                  <div className="relative z-10 mt-5 overflow-hidden rounded-[24px] border border-white/20 bg-white/12 p-3 backdrop-blur-xl">
                    <div className="relative overflow-hidden rounded-[18px] bg-[#F4F6F2]/92">
                      <div className="absolute left-3.5 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#303936] shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#268451]" />
                        All systems ready
                      </div>
                      {previewVehicle?.imageUrl && (
                        <img
                          key={previewVehicle.id}
                          src={previewVehicle.imageUrl}
                          alt={`${previewVehicle.name} sample vehicle`}
                          className="aspect-[16/9] w-full object-contain p-3 drop-shadow-[0_18px_22px_rgba(0,0,0,0.22)]"
                        />
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3 px-1">
                      <div className="min-w-0">
                        <p className="truncate text-base font-extrabold text-white">
                          {previewVehicle?.name ?? 'Your vehicle'}
                        </p>
                        <p className="text-xs text-white/70">
                          {previewType === 'motorcycle' ? 'Motorcycle' : 'Car'} · sample profile
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-white/20 bg-white/12 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F2DCAA]">
                        Preview
                      </span>
                    </div>
                  </div>

                  {/* Mini Bento Telemetry Strip */}
                  <div className="relative z-10 mt-3 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-white/18 bg-black/20 p-3.5 backdrop-blur-md">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
                        Odometer
                      </p>
                      <p className="mt-1.5 flex items-baseline gap-1.5">
                        <span className="tabular-nums text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                          12,450
                        </span>
                        <span className="text-xs font-semibold text-white/70">km</span>
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/18 bg-white/10 p-3.5 backdrop-blur-md">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
                        Next service
                      </p>
                      <p className="mt-1.5 text-sm font-extrabold text-[#F2DCAA]">Engine oil</p>
                      <p className="mt-0.5 tabular-nums text-xs text-white/75">
                        {engineOilGuide
                          ? `Every ${engineOilGuide.defaultIntervalKm.toLocaleString()} km`
                          : 'Track your interval'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Floating Glass Badges */}
                <div className="absolute z-10 -left-5 top-[44%] hidden -translate-y-1/2 rounded-2xl border border-white/85 bg-white/75 px-4 py-3 shadow-lg backdrop-blur-2xl sm:block lg:-left-8">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5F6C64]">
                    Always in sync
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-xs font-extrabold text-[#252C29]">
                    <Gauge className="h-4 w-4 text-[#D88A35]" aria-hidden="true" />
                    Odometer-aware reminders
                  </p>
                </div>

                <div className="absolute z-10 -bottom-4 right-5 hidden items-center gap-2 rounded-full border border-white/85 bg-[#FBF4E6]/85 px-4 py-2 text-xs font-bold text-[#805616] shadow-md backdrop-blur-2xl sm:flex">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  Custom plate &amp; renewal tracker
                </div>
              </Reveal>
            </div>
          </section>

          {/* 2. PROBLEM -> SOLUTION STORY */}
          <section className="py-16 sm:py-24">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-7 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16 lg:px-10">
              <Reveal>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5F6C64]">
                  The little things add up
                </p>
                <h2 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-[#252C29] sm:text-5xl">
                  Important details shouldn’t live in five different places.
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed font-medium text-[#526057] sm:text-base">
                  A mileage note here. A service receipt there. A renewal week you meant to
                  remember. Garahe brings the useful details into one calm, frosted dashboard.
                </p>
                <a
                  href="#how-it-works"
                  className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[#244C3A] hover:underline"
                >
                  See how it comes together
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Reveal>

              <Reveal delay={100} className="relative min-h-[330px]">
                <div className="absolute left-[4%] top-[5%] w-[46%] -rotate-6 rounded-2xl border border-white/80 bg-[#FBF4E6]/75 p-4 shadow-md backdrop-blur-xl sm:p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#805616]">
                    Note to self
                  </p>
                  <p className="mt-2.5 text-lg font-extrabold italic text-[#303936]">
                    Oil change soon?
                  </p>
                  <div className="mt-4 h-px bg-[#D8C393]/50" />
                  <p className="mt-2 text-[11px] font-medium text-[#74654F]">Mileage: __________</p>
                </div>

                <div
                  className={`${glassSurface} absolute right-[3%] top-[2%] w-[44%] rotate-3 rounded-2xl p-4 sm:p-5`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
                      Renewal window
                    </p>
                    <CalendarDays className="h-4 w-4 text-[#D88A35]" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-xl font-extrabold text-[#252C29]">Which week?</p>
                  <div className="mt-3.5 flex gap-1.5">
                    {[0, 1, 2, 3].map((item) => (
                      <span
                        key={item}
                        className={`h-2 flex-1 rounded-full ${
                          item === 1 ? 'bg-[#D88A35]' : 'bg-[#244C3A]/12'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="absolute bottom-[5%] left-[12%] w-[40%] rotate-3 rounded-2xl border border-white/80 bg-[#F4E5D2]/75 p-4 shadow-md backdrop-blur-xl sm:p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#805616]">
                    Service receipt
                  </p>
                  <div className="mt-4 space-y-2">
                    <span className="block h-2 w-[80%] rounded-full bg-[#C6A276]/55" />
                    <span className="block h-2 w-[58%] rounded-full bg-[#C6A276]/40" />
                    <span className="block h-2 w-[70%] rounded-full bg-[#C6A276]/40" />
                  </div>
                </div>

                <div className="absolute bottom-[6%] right-[5%] z-10 w-[48%] rounded-[24px] border border-white/25 bg-gradient-to-br from-[#244C3A] to-[#163125] p-4 text-white shadow-[0_24px_48px_-22px_rgba(16,42,30,0.85)] sm:p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/12 text-[#F2DCAA]">
                    <Wrench className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#D8C393]">
                    Garahe cockpit
                  </p>
                  <p className="mt-1 text-lg font-extrabold leading-tight">One clearer picture.</p>
                  <p className="mt-1.5 text-xs text-white/70">
                    Vehicle · service · maintenance
                  </p>
                </div>
              </Reveal>
            </div>
          </section>

          {/* 3. FROSTED BENTO FEATURES GRID */}
          <section id="features" className="scroll-mt-24 py-16 sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-10">
              <Reveal className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 md:flex-row md:items-end">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5F6C64]">
                    A garage that remembers
                  </p>
                  <h2 className="mt-2.5 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-[#252C29] sm:text-5xl">
                    Less guesswork.
                    <br />
                    More good miles.
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed font-medium text-[#526057]">
                  Practical, offline-first tools to understand your vehicle, keep its history, and
                  plan every service ahead of time.
                </p>
              </Reveal>

              <div className="grid gap-4 md:grid-cols-12">
                {/* Maintenance Tracker Spotlight */}
                <Reveal className="md:col-span-7">
                  <article className="relative h-full min-h-[310px] overflow-hidden rounded-[28px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#163125] p-6 text-white shadow-[0_22px_50px_-26px_rgba(16,42,30,0.82)] sm:p-8">
                    <div className="relative flex items-start justify-between gap-4">
                      <div className="max-w-sm">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-[#F2DCAA]">
                          <Gauge className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#D8C393]">
                          Maintenance tracker
                        </p>
                        <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                          Know what’s coming up.
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/75">
                          Use your odometer and service intervals to keep routine care in view.
                        </p>
                      </div>
                    </div>
                    <div className="relative mt-6 grid gap-2.5 sm:grid-cols-2">
                      {[engineOilGuide, beltGuide]
                        .filter((part) => part !== undefined)
                        .map((part) => (
                          <div
                            key={part.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md"
                          >
                            <span className="text-xs font-bold text-white">{part.name}</span>
                            <span className="shrink-0 tabular-nums text-xs font-bold text-[#F2DCAA]">
                              {part.defaultIntervalKm.toLocaleString()} km
                            </span>
                          </div>
                        ))}
                    </div>
                  </article>
                </Reveal>

                {/* Vehicle Management */}
                <Reveal delay={70} className="md:col-span-5">
                  <article className={`${glassSurface} h-full min-h-[310px] rounded-[28px] p-6 sm:p-8`}>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/85 bg-white/75 text-[#244C3A]">
                        <Car className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
                        Vehicle profiles
                      </span>
                    </div>
                    <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-[#252C29]">
                      Every ride, in its place.
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#526057]">
                      Save your make, model, trim version, original or modified color, and custom
                      photo.
                    </p>
                    <div className="mt-6 flex items-center gap-2.5">
                      {[demoBike, demoCar].map((vehicle) => (
                        <div
                          key={vehicle?.id ?? 'sample-vehicle'}
                          className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-white/85 bg-white/70 p-2.5 backdrop-blur-md"
                        >
                          {vehicle?.imageUrl && (
                            <img
                              src={vehicle.imageUrl}
                              alt=""
                              className="h-10 w-12 shrink-0 rounded-xl bg-[#F2F4F0] object-contain"
                            />
                          )}
                          <span className="truncate text-xs font-bold text-[#252C29]">
                            {vehicle?.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </article>
                </Reveal>

                {/* Service History */}
                <Reveal delay={30} className="md:col-span-4">
                  <article className="h-full min-h-[270px] rounded-[28px] border border-[#E8D5B5]/85 bg-[#FBF4E6]/65 p-6 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(128,86,22,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] sm:p-7">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/85 bg-white/75 text-[#805616]">
                      <History className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#805616]">
                      Service history
                    </p>
                    <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#252C29]">
                      Keep the work, not the paper.
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#685B49]">
                      Record service dates, odometer readings, costs, and notes in one searchable
                      timeline.
                    </p>
                  </article>
                </Reveal>

                {/* Maintenance Guides */}
                <Reveal delay={90} className="md:col-span-4">
                  <article className={`${glassSurface} h-full min-h-[270px] rounded-[28px] p-6 sm:p-7`}>
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/85 bg-white/75 text-[#244C3A]">
                      <BookOpen className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
                      Pocket mechanic
                    </p>
                    <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#252C29]">
                      Know what to check.
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#526057]">
                      Straightforward care steps for the parts your vehicle relies on.
                    </p>
                    {engineOilGuide?.maintenanceSteps[0] && (
                      <p className="mt-4 border-l-2 border-[#D88A35] pl-3 text-xs leading-relaxed font-medium text-[#4E5A53]">
                        {engineOilGuide.maintenanceSteps[0]}
                      </p>
                    )}
                  </article>
                </Reveal>

                {/* Troubleshooting */}
                <Reveal delay={150} className="md:col-span-4">
                  <article className={`${glassSurface} h-full min-h-[270px] rounded-[28px] p-6 sm:p-7`}>
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/85 bg-white/75 text-[#805616]">
                      <TriangleAlert className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
                      Troubleshooting
                    </p>
                    <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#252C29]">
                      Make sense of a symptom.
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#526057]">
                      Search common signs, likely causes, and when to stop riding.
                    </p>
                    {oilIssue && (
                      <div className="mt-4 rounded-2xl border border-white/85 bg-white/65 p-3">
                        <p className="flex items-center gap-2 text-xs font-bold text-[#303936]">
                          <CircleAlert className="h-4 w-4 shrink-0 text-[#B16D2D]" aria-hidden="true" />
                          {oilIssue.symptom}
                        </p>
                      </div>
                    )}
                  </article>
                </Reveal>

                {/* Plate Studio & Renewal */}
                <Reveal delay={30} className="md:col-span-5">
                  <article className="relative h-full min-h-[270px] overflow-hidden rounded-[28px] border border-[#E8D5B5]/85 bg-[#FBF4E6]/65 p-6 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_14px_34px_-18px_rgba(128,86,22,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)] sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/85 bg-white/75 text-[#805616]">
                          <CalendarDays className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#805616]">
                          Plate studio &amp; renewal
                        </p>
                        <h3 className="mt-1.5 max-w-xs text-2xl font-extrabold tracking-tight text-[#252C29]">
                          Plan renewal without the scramble.
                        </h3>
                      </div>
                      <div className="hidden rotate-3 rounded-xl border-2 border-[#244C3A]/30 bg-[#235A3B] px-3 py-2 text-center text-[#F4F1E4] shadow-md sm:block">
                        <p className="font-mono text-sm font-black tracking-widest">ABC★123</p>
                        <p className="mt-0.5 text-[8px] font-bold tracking-[0.2em] opacity-80">
                          PHILIPPINES
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-[#685B49]">
                      Customize a realistic embossed plate for your ride, track your renewal
                      window, and check off your preparation list.
                    </p>
                  </article>
                </Reveal>

                {/* Local Backup */}
                <Reveal delay={90} className="md:col-span-4">
                  <article className={`${glassSurface} h-full min-h-[270px] rounded-[28px] p-6 sm:p-7`}>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/85 bg-white/75 text-[#244C3A]">
                        <Download className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <RotateCcw className="h-5 w-5 text-[#5F6C64]" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#5F6C64]">
                      Portable backup
                    </p>
                    <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#252C29]">
                      Keep a copy close.
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#526057]">
                      Export or restore a JSON backup of your vehicles, intervals, and service
                      history anytime.
                    </p>
                  </article>
                </Reveal>

                {/* Offline-first */}
                <Reveal delay={150} className="md:col-span-3">
                  <article className="h-full min-h-[270px] rounded-[28px] border border-white/20 bg-gradient-to-br from-[#2B3430] to-[#1A211E] p-6 text-white shadow-[0_20px_44px_-24px_rgba(16,24,20,0.8)] sm:p-7">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#F2DCAA]">
                      <HardDrive className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
                      Offline-first
                    </p>
                    <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight">
                      Your garage, close at hand.
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">
                      Everything lives privately in this browser. No account required.
                    </p>
                  </article>
                </Reveal>
              </div>
            </div>
          </section>

          {/* 4. HOW IT WORKS */}
          <section id="how-it-works" className="scroll-mt-24 py-16 sm:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-7 lg:px-10">
              <div className={`${glassSurface} rounded-[32px] p-6 sm:p-10 lg:p-12`}>
                <Reveal className="max-w-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5F6C64]">
                    A simple routine
                  </p>
                  <h2 className="mt-2.5 text-3xl font-extrabold leading-tight tracking-tight text-[#252C29] sm:text-5xl">
                    Set it up once. Keep it rolling.
                  </h2>
                </Reveal>

                <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    { number: '01', title: 'Add your ride', body: 'Pick your vehicle, trim, and color.' },
                    { number: '02', title: 'Set the mileage', body: 'Enter the odometer reading you see today.' },
                    { number: '03', title: 'See what’s next', body: 'Track intervals tailored to your ride.' },
                    { number: '04', title: 'Log the work', body: 'Save dates, costs, and notes in one tap.' },
                    { number: '05', title: 'Stay ready', body: 'Check guides and renewal windows offline.' },
                  ].map((step, index) => (
                    <li key={step.number}>
                      <Reveal
                        delay={index * 55}
                        className="h-full rounded-2xl border border-white/85 bg-white/65 p-4 backdrop-blur-md"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#244C3A] tabular-nums text-xs font-extrabold text-white">
                          {step.number}
                        </span>
                        <h3 className="mt-4 text-sm font-extrabold text-[#252C29]">{step.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5F6C64]">{step.body}</p>
                      </Reveal>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* 5. WHY GARAHE */}
          <section id="about" className="scroll-mt-24 px-4 py-8 sm:px-7 lg:px-10">
            <div className="mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-white/25 bg-gradient-to-br from-[#244C3A] via-[#1F4232] to-[#152E23] px-6 py-12 text-white shadow-[0_26px_60px_-30px_rgba(16,42,30,0.85)] sm:px-10 sm:py-16 lg:px-14">
              <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-16">
                <Reveal>
                  <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#D8C393]">
                    <span className="h-px w-7 bg-[#D88A35]" />
                    Why Garahe
                  </p>
                  <h2 className="mt-4 max-w-xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                    Built around how people actually care for a vehicle.
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                    Practical, approachable, and made for everyday check-ins that keep you
                    prepared for the road.
                  </p>
                </Reveal>

                <Reveal delay={100}>
                  <ul className="space-y-3">
                    {[
                      ['Made for owners', 'Motorcycles, scooters, and cars each have their own intervals.'],
                      ['A clearer history', 'Keep odometer readings, costs, and service notes beside the vehicle.'],
                      ['Local-first by design', 'Your garage data stays in this browser, with zero sign-up friction.'],
                      ['Useful, not overwhelming', 'Clear health gauges, pocket guides, and renewal reminders.'],
                    ].map(([title, body]) => (
                      <li
                        key={title}
                        className="flex gap-3.5 rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-md"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/12 text-[#F2DCAA]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-sm font-extrabold">{title}</span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-white/70">
                            {body}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </div>
          </section>

          {/* 6. FINAL CTA */}
          <section className="px-4 py-14 sm:px-7 sm:py-20 lg:px-10">
            <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-[#E8D5B5]/85 bg-[#FBF4E6]/72 px-6 py-10 backdrop-blur-2xl backdrop-saturate-[165%] shadow-[0_18px_44px_-22px_rgba(128,86,22,0.22),inset_0_1px_1px_rgba(255,255,255,0.95)] sm:px-10 sm:py-14 lg:px-16">
              <div className="relative grid items-end gap-8 md:grid-cols-[1fr_auto]">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#805616]">
                    Ready when you are
                  </p>
                  <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#252C29] sm:text-5xl">
                    Give every ride a place to call home.
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed font-medium text-[#685B49]">
                    Start with one vehicle. Add mileage, plates, and service logs as you go.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={startOnboarding}
                  className="garahe-primary-button inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#244C3A] px-7 text-sm font-extrabold text-white shadow-[0_14px_30px_-14px_rgba(24,56,42,0.75)] transition hover:-translate-y-0.5 hover:bg-[#1D3E2F] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244C3A] focus-visible:ring-offset-2 motion-reduce:transform-none"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </Reveal>
          </section>
        </main>

        {/* FOOTER */}
        <footer className="border-t border-white/75 bg-white/45 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-7 md:flex-row md:items-center md:justify-between lg:px-10">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#244C3A] text-white">
                <TireIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-[#252C29]">Garahe</p>
                <p className="text-xs text-[#5F6C64]">
                  Offline-first companion for the vehicles that keep you moving.
                </p>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-x-6 gap-y-2" aria-label="Footer navigation">
              {navigationLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-xs font-semibold text-[#526057] hover:text-[#244C3A]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => setShowIntro(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#244C3A] hover:underline"
              >
                <Power className="h-3.5 w-3.5" aria-hidden="true" />
                Replay ignition
              </button>
            </nav>

            <p className="text-xs font-medium text-[#747D77]">© {copyrightYear} Garahe</p>
          </div>
        </footer>
      </div>
    </>
  );
}