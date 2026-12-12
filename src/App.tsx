import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { clearGarageData, listVehicles } from './data/local/garageRepository';
import { useLocalQuery } from './data/local/useLocalQuery';
import { LandingPage } from './features/landing/LandingPage';
import { OnboardingForm } from './features/onboarding/OnboardingForm';

const GarageLayout = lazy(() =>
  import('./app/layouts/GarageLayout').then((module) => ({
    default: module.GarageLayout,
  }))
);

function LandingRoute({ hasGarage }: { hasGarage: boolean }) {
  const navigate = useNavigate();

  return <LandingPage onGetStarted={() => navigate(hasGarage ? '/dashboard' : '/onboarding')} />;
}

function OnboardingRoute() {
  const navigate = useNavigate();

  return (
    <OnboardingForm
      onComplete={() => navigate('/dashboard', { replace: true })}
      onBackToLanding={() => navigate('/', { replace: true })}
    />
  );
}

function LegacyGarageRoute() {
  const { pathname, search } = useLocation();
  const legacyRoutes: Record<string, string> = {
    '/garage': '/dashboard',
    '/garage/maintenance': '/maintenance',
    '/garage/service-history': '/service',
    '/garage/guides': '/guide',
    '/garage/registration': '/registration',
    '/garage/settings': '/settings',
  };
  const componentDetail = pathname.match(/^\/garage\/components\/([^/]+)$/);
  const destination = componentDetail
    ? `/maintenance/components/${componentDetail[1]}`
    : legacyRoutes[pathname] ?? '/dashboard';

  return <Navigate to={`${destination}${search}`} replace />;
}

export default function App() {
  const vehicles = useLocalQuery(listVehicles);

  if (vehicles === undefined) {
    return <LoadingScreen />;
  }

  const garageElement =
    vehicles.length === 0 ? (
      <Navigate to="/" replace />
    ) : (
      <Suspense fallback={<LoadingScreen />}>
        <GarageLayout vehicles={vehicles} onReset={clearGarageData} />
      </Suspense>
    );

  return (
    <Routes>
      <Route path="/" element={<LandingRoute hasGarage={vehicles.length > 0} />} />
      <Route path="/onboarding" element={<OnboardingRoute />} />
      <Route path="/dashboard" element={garageElement} />
      <Route path="/maintenance" element={garageElement} />
      <Route path="/maintenance/components/:componentId" element={garageElement} />
      <Route path="/service" element={garageElement} />
      <Route path="/guide" element={garageElement} />
      <Route path="/registration" element={garageElement} />
      <Route path="/settings" element={garageElement} />
      <Route path="/garage/*" element={<LegacyGarageRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8F5]">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-[#DDE3DC] border-t-[#244C3A] motion-reduce:animate-none"
        role="status"
        aria-label="Loading your garage"
      />
    </main>
  );
}
