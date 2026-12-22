import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { cn } from "@/lib/utils";
import { AgentSideNav } from "@/components/sales/agent-sidenav";
import { AdmissionsProvider } from "@/components/sales/admissions/context";
import { ModuleTabs, type ModuleTab } from "@/components/ModuleTabs";

const TABS: ModuleTab[] = [
  { to: "/admission", label: "Overview", exact: true },
  { to: "/admission/agents", label: "Agents" },
  { to: "/admission/fee-concession", label: "Fees Concession" },
  { to: "/admission/applications", label: "Applications" },
];

export const Route = createFileRoute("/admission")({
  head: () => ({
    meta: [
      { title: "Admission — Manager Edu" },
      { name: "description", content: "Manage Skill AI admissions, agents, leads, applications and tuition finance." },
      { property: "og:title", content: "Admission — Manager Edu" },
      { property: "og:description", content: "Manage Skill AI admissions, agents, leads, applications and tuition finance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdmissionLayout,
});

function AdmissionLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isCallCenter = pathname.startsWith("/admission/call-center");
  // The Agent Panel page carries its own agent table, so the side list is redundant there.
  const hideSideNav = isCallCenter || pathname.startsWith("/admission/agent-panel") || pathname.startsWith("/admission/fee-concession") || pathname.startsWith("/admission/applications");
  return (
    <AppShell title="Admission">
      <AdmissionsProvider>
        <div className="space-y-6">
          {!pathname.startsWith("/admission/agent-panel") && <ModuleTabs label="Admission pages" tabs={TABS} />}
          <div className="flex">
            {!hideSideNav && <AgentSideNav />}
            <div className={cn("min-w-0 flex-1", !hideSideNav && "pl-6")}>
              <Outlet />
            </div>
          </div>
        </div>
      </AdmissionsProvider>
    </AppShell>
  );
}
