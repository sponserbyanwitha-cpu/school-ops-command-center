import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/features/hr/dashboard";
import { HRShell } from "@/features/hr/shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/dashboard")({
  head: pageHead("HR Dashboard", "Overview of recruitment, people and payroll activity."),
  component: Page,
});

function Page() {
  return (
    <HRShell>
      <DashboardPage />
    </HRShell>
  );
}
