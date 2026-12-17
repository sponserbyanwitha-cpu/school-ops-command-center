import { Outlet } from '@tanstack/react-router';
import { AppShell } from '@/components/AppShell';
import { ModuleTabs } from '@/components/ModuleTabs';
import { ToastProvider } from './ui';
const tabs=[{to:'/compliance',label:'Dashboard',exact:true},{to:'/compliance/requests',label:'Requests'},{to:'/compliance/onboarding',label:'Company onboarding'},{to:'/compliance/notifications',label:'Notifications'},{to:'/compliance/profile',label:'Profile'}];
export function ComplianceLayout() { return <AppShell title="Compliance"><div className="space-y-6"><ModuleTabs tabs={tabs} label="Compliance client pages"/><div className="compliance-client"><div className="local-notice">Client workspace · Browser-local records · Live CA delivery and payments are not connected.</div><ToastProvider><Outlet/></ToastProvider></div></div></AppShell>; }
