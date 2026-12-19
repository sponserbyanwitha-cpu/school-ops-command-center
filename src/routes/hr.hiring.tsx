import { createFileRoute } from "@tanstack/react-router";
import { HiringPage } from "@/features/hr/hiring";
import { HRShell } from "@/features/hr/shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/hiring")({
  head: pageHead("HR Hiring", "Track candidates, interviews and offers, and convert hires into employees."),
  component: Page,
});

function Page() {
  return (
    <HRShell>
      <HiringPage />
    </HRShell>
  );
}
