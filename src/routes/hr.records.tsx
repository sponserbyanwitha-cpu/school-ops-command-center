import { createFileRoute } from "@tanstack/react-router";
import { RecordsPage } from "@/features/hr/records";
import { HRShell } from "@/features/hr/shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/records")({
  head: pageHead("HR Records", "View job requirements, employee details and payroll records."),
  component: Page,
});

function Page() {
  return (
    <HRShell>
      <RecordsPage />
    </HRShell>
  );
}
