import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { LeftDock } from './components/LeftDock';
import { LeftPanel } from './components/LeftPanel';
import { MapContainer } from './components/MapContainer';
import { MobileBottomSheet } from './components/MobileBottomSheet';
import { ReportModal } from './components/ReportModal';
import { MyReportsModal } from './components/MyReportsModal';
import { SupportChatModal } from './components/SupportChatModal';
import { LegendModal } from './components/LegendModal';
import { AuthModal } from './components/AuthModal';
import { AdminConsole } from './components/AdminConsole';
import { EditorWorkspace } from './components/EditorWorkspace';
import { AnalystWorkspace } from './components/AnalystWorkspace';
import { SettingsModal } from './components/SettingsModal';
import { ListAlternativeModal } from './components/ListAlternativeModal';
import { NotificationsModal } from './components/NotificationsModal';
import { FuelSelectorModal } from './components/FuelSelectorModal';
import { UserProfileModal } from './components/UserProfileModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { LegalModal } from './components/LegalModal';
import { ErrorBoundary } from './components/ErrorBoundary';

export const MainLayout: React.FC = () => {
  const { user } = useApp();
  const [legalModalState, setLegalModalState] = React.useState<{ isOpen: boolean; tab: 'privacy' | 'terms' | 'steps' }>({
    isOpen: false,
    tab: 'privacy'
  });

  const handleOpenLegalModal = (tab: 'privacy' | 'terms' | 'steps' = 'privacy') => {
    setLegalModalState({ isOpen: true, tab });
  };

  // Mandatory Auth Gate: block all app features until user logs in or signs up
  if (!user) {
    return <AuthModal isGate />;
  }

  return (
    <div className="w-screen h-dvh overflow-hidden flex flex-col bg-outerBg dark:bg-darkOuter p-0 md:p-2.5">
      {/* Outer App Panel Container — Full-bleed edge-to-edge on mobile, rounded panel on desktop */}
      <div className="w-full h-full flex flex-col bg-appPanel dark:bg-darkPanel rounded-none md:rounded-panel shadow-float border-0 md:border border-yolBorder dark:border-darkBorder overflow-hidden">
        {/* Top Header */}
        <Header />

        {/* Workspace Body Area */}
        <div className="flex-1 flex overflow-hidden p-0 pb-[72px] md:p-2.5 gap-2.5 relative">
          {/* Desktop Left Rail Dock */}
          <LeftDock />

          {/* Desktop Left Card Panel */}
          <LeftPanel />

          {/* Interactive Map */}
          <main className="flex-1 h-full relative" aria-label="Interactive Map Area">
            <MapContainer />
          </main>
        </div>

        {/* Mobile Bottom Sheet & Nav Bar */}
        <MobileBottomSheet />

        {/* Interactive Modals and Workspaces */}
        <ReportModal />
        <MyReportsModal />
        <SupportChatModal />
        <LegendModal />
        <AuthModal />
        <AdminConsole />
        <EditorWorkspace />
        <AnalystWorkspace />
        <SettingsModal />
        <ListAlternativeModal />
        <NotificationsModal />
        <FuelSelectorModal />
        <UserProfileModal onOpenLegalModal={handleOpenLegalModal} />
        <CookieConsentBanner onOpenLegalModal={handleOpenLegalModal} />
        <LegalModal 
          isOpen={legalModalState.isOpen} 
          onClose={() => setLegalModalState(prev => ({ ...prev, isOpen: false }))} 
          defaultTab={legalModalState.tab} 
        />
      </div>
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
