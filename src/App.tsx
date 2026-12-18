import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { ShieldAlert } from 'lucide-react';
import { Toaster } from 'sonner';
import { NexoraProvider, useNexora } from './context/NexoraContext';
import { AdminShell, PortalShell, PublicShell } from './components/layout/AppShells';
import { DemoSwitcher } from './components/ui/DemoSwitcher';
import { EmptyState } from './components/ui/Primitives';

// الواجهة العامة
import { LandingPage } from './pages/public/LandingPage';
import { PublicOpportunitiesPage } from './pages/public/PublicOpportunitiesPage';
import { AuthPage } from './pages/public/AuthPage';

// بوابة المساهم
import { PortalOverviewPage } from './pages/portal/PortalOverviewPage';
import { PortalKycPage } from './pages/portal/PortalKycPage';
import { PortalWalletPage } from './pages/portal/PortalWalletPage';
import { PortalOpportunitiesPage } from './pages/portal/PortalOpportunitiesPage';
import { PortalSubscriptionsPage } from './pages/portal/PortalSubscriptionsPage';
import { PortalInboxPage } from './pages/portal/PortalInboxPage';
import { PortalSupportPage } from './pages/portal/PortalSupportPage';

// لوحة الإدارة
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminShareholdersPage } from './pages/admin/AdminShareholdersPage';
import { AdminTreasuryPage } from './pages/admin/AdminTreasuryPage';
import { AdminOpportunitiesPage } from './pages/admin/AdminOpportunitiesPage';
import { AdminOpportunitySubscribersPage } from './pages/admin/AdminOpportunitySubscribersPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminTeamPage } from './pages/admin/AdminTeamPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const NoPermission: React.FC = () => (
  <EmptyState
    icon={ShieldAlert}
    title="لا تملك صلاحية عرض هذه الوحدة"
    description="يتم التحكم بالوصول وفق صلاحيات RBAC للدور الوظيفي النشط حالياً. جرّب التبديل إلى المدير العام من أداة المعاينة."
  />
);

const AppRouter: React.FC = () => {
  const { route, session, hasPermission } = useNexora();

  const renderAnimated = (key: string, node: React.ReactNode) => (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {node}
      </motion.div>
    </AnimatePresence>
  );

  // صفحات الواجهة العامة
  if (route === 'landing' || route === 'public_opportunities' || route === 'auth' || session.userType === 'guest') {
    const publicNode =
      route === 'public_opportunities' ? (
        <PublicOpportunitiesPage />
      ) : route === 'auth' ? (
        <AuthPage />
      ) : (
        <LandingPage />
      );
    return (
      <PublicShell>
        {renderAnimated(route, publicNode)}
      </PublicShell>
    );
  }

  // بوابة المساهم
  if (session.userType === 'shareholder') {
    let portalNode: React.ReactNode = <PortalOverviewPage />;
    switch (route) {
      case 'portal_kyc':
        portalNode = <PortalKycPage />;
        break;
      case 'portal_wallet':
        portalNode = <PortalWalletPage />;
        break;
      case 'portal_opportunities':
        portalNode = <PortalOpportunitiesPage />;
        break;
      case 'portal_subscriptions':
        portalNode = <PortalSubscriptionsPage />;
        break;
      case 'portal_inbox':
        portalNode = <PortalInboxPage />;
        break;
      case 'portal_support':
        portalNode = <PortalSupportPage />;
        break;
      default:
        portalNode = <PortalOverviewPage />;
    }
    return (
      <PortalShell>
        {renderAnimated(route, portalNode)}
      </PortalShell>
    );
  }

  // لوحة الإدارة (مع فرض صلاحيات RBAC لحظياً)
  let adminNode: React.ReactNode = <AdminOverviewPage />;
  switch (route) {
    case 'admin_overview':
      adminNode = hasPermission('overview', 'view') ? <AdminOverviewPage /> : <NoPermission />;
      break;
    case 'admin_shareholders':
      adminNode = hasPermission('shareholders', 'view') ? <AdminShareholdersPage /> : <NoPermission />;
      break;
    case 'admin_treasury':
      adminNode = hasPermission('treasury', 'view') ? <AdminTreasuryPage /> : <NoPermission />;
      break;
    case 'admin_opportunities':
      adminNode = hasPermission('opportunities', 'view') ? <AdminOpportunitiesPage /> : <NoPermission />;
      break;
    case 'admin_opportunity_subscribers':
      adminNode = hasPermission('opportunities', 'view') ? <AdminOpportunitySubscribersPage /> : <NoPermission />;
      break;
    case 'admin_bookings':
      adminNode = hasPermission('bookings', 'view') ? <AdminBookingsPage /> : <NoPermission />;
      break;
    case 'admin_messages':
      adminNode = hasPermission('messages', 'view') ? <AdminMessagesPage /> : <NoPermission />;
      break;
    case 'admin_team':
      adminNode = hasPermission('team', 'view') ? <AdminTeamPage /> : <NoPermission />;
      break;
    case 'admin_settings':
      adminNode = hasPermission('settings', 'view') ? <AdminSettingsPage /> : <NoPermission />;
      break;
    default:
      adminNode = hasPermission('overview', 'view') ? <AdminOverviewPage /> : <NoPermission />;
  }

  return (
    <AdminShell>
      {renderAnimated(route, adminNode)}
    </AdminShell>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <NexoraProvider>
        <AppRouter />
        <DemoSwitcher />
        <Toaster
          position="top-center"
          dir="rtl"
          richColors
          toastOptions={{
            style: {
              fontFamily: 'Thmanyah Sans, system-ui, sans-serif',
              borderRadius: '14px',
            },
          }}
        />
      </NexoraProvider>
    </MotionConfig>
  );
}

export default App;
