import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { CmsDataProvider } from './context/CmsDataContext';
import type { MoleculeType } from './data/labData';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AnnouncementBar } from './components/sections/AnnouncementBar';
import { LabPreloader } from './components/common/LabPreloader';
import { SmoothScrollManager } from './components/common/SmoothScrollManager';
import mmsLabLogo from './assets/mms-lab-logo.png';
import { HomePage } from './pages/HomePage';

const ResearchPage = lazy(() =>
  import('./pages/ResearchPage').then((m) => ({ default: m.ResearchPage }))
);
const PublicationsPage = lazy(() =>
  import('./pages/PublicationsPage').then((m) => ({ default: m.PublicationsPage }))
);
const TeamPage = lazy(() =>
  import('./pages/TeamPage').then((m) => ({ default: m.TeamPage }))
);
const ActivitiesPage = lazy(() =>
  import('./pages/ActivitiesPage').then((m) => ({ default: m.ActivitiesPage }))
);
const FacultyProfilePage = lazy(() =>
  import('./pages/FacultyProfilePage').then((m) => ({ default: m.FacultyProfilePage }))
);
const ContactOpportunitiesPage = lazy(() =>
  import('./pages/ContactOpportunitiesPage').then((m) => ({ default: m.ContactOpportunitiesPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminPortalPage = lazy(() =>
  import('./pages/admin/AdminPortalPage').then((m) => ({ default: m.AdminPortalPage }))
);

const RouteFallback: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 text-center font-mono text-xs text-[var(--text-muted)]">
    Loading page…
  </div>
);

const AppShell: React.FC<{
  activeModel: MoleculeType;
  onSelectModel: (model: MoleculeType) => void;
}> = ({ activeModel, onSelectModel }) => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminPortalPage />} />
          <Route path="/admin/*" element={<AdminPortalPage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10000] focus:rounded-xl focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--bg-surface)] focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <AnnouncementBar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/"
              element={<HomePage activeModel={activeModel} onSelectModel={onSelectModel} />}
            />
            <Route
              path="/research"
              element={<ResearchPage activeModel={activeModel} onSelectModel={onSelectModel} />}
            />
            <Route path="/publications" element={<PublicationsPage />} />
            <Route path="/pi" element={<FacultyProfilePage />} />
            <Route path="/faculty/moumita-saharay" element={<FacultyProfilePage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route path="/contact" element={<ContactOpportunitiesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
};

const AppContent: React.FC<{
  activeModel: MoleculeType;
  onSelectModel: (model: MoleculeType) => void;
}> = ({ activeModel, onSelectModel }) => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && (
        <LabPreloader logoSrc={mmsLabLogo} durationMs={900} onlyOncePerSession />
      )}
      <SmoothScrollManager />
      <AppShell activeModel={activeModel} onSelectModel={onSelectModel} />
    </>
  );
};

export const App: React.FC = () => {
  const [activeModel, setActiveModel] = useState<MoleculeType>('silk');

  return (
    <ThemeProvider>
      <CmsDataProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <AppContent activeModel={activeModel} onSelectModel={setActiveModel} />
          </BrowserRouter>
        </MotionConfig>
      </CmsDataProvider>
    </ThemeProvider>
  );
};

export default App;
