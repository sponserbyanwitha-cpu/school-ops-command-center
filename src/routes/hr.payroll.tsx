import { createFileRoute } from "@tanstack/react-router";
import { PayrollPage } from "@/features/hr/payroll";
import { HRShell } from "@/features/hr/shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/payroll")({
  head: pageHead("HR Payroll", "Manage employee payroll working sheets and salary entries."),
  component: Page,
});

function Page() {
  return (
    <HRShell>
      <PayrollPage />
    </HRShell>
  );
}
