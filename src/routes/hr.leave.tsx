import { createFileRoute } from "@tanstack/react-router";
import { LeavePage } from "@/features/hr/time-off";
import { HRShell } from "@/features/hr/shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/leave")({
  head: pageHead("HR Leave", "Review employee time-off requests, leave balances and approvals."),
  component: Page,
});

function Page() {
  return (
    <HRShell>
      <LeavePage />
    </HRShell>
  );
}
