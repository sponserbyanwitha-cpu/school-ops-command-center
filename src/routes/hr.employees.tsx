import { createFileRoute } from "@tanstack/react-router";
import { EmployeesPage } from "@/features/hr/employees";
import { HRShell } from "@/features/hr/shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/employees")({
  head: pageHead("HR Employees", "Employee profiles with contact, department, manager and salary details."),
  component: Page,
});

function Page() {
  return (
    <HRShell>
      <EmployeesPage />
    </HRShell>
  );
}
