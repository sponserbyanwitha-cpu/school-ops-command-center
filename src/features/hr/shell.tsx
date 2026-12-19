import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { ModuleTabs, type ModuleTab } from "@/components/ModuleTabs";

/** The HR menu: the staff requests page plus the HR workspace pages. */
export const hrTabs: readonly ModuleTab[] = [
  { to: "/hr", label: "Requests", exact: true },
  { to: "/hr/dashboard", label: "Dashboard" },
  { to: "/hr/hiring", label: "Hiring" },
  { to: "/hr/employees", label: "Employees" },
  { to: "/hr/leave", label: "Leave" },
  { to: "/hr/attendance", label: "Attendance" },
  { to: "/hr/payroll", label: "Payroll" },
  { to: "/hr/access", label: "Access Setup" },
  { to: "/hr/records", label: "Records" },
];

export function HrMenu() {
  return (
    <div className="mb-6">
      <ModuleTabs tabs={hrTabs} label="HR menu" />
    </div>
  );
}

/** Wraps one HR workspace page in the site shell with the HR menu on top. */
export function HRShell({ children }: { children: ReactNode }) {
  return (
    <AppShell title="HR">
      <HrMenu />
      <div className="hr-shell">
        <div className="hr-main">
          <main className="hr-content hr-page-enter">{children}</main>
        </div>
      </div>
    </AppShell>
  );
}
