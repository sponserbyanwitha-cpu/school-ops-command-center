import { createFileRoute } from "@tanstack/react-router";
import { AttendancePage } from "@/features/hr/attendance";
import { HRShell } from "@/features/hr/shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/attendance")({
  head: pageHead("HR Attendance", "Review attendance and record employee check-in and check-out times."),
  component: Page,
});

function Page() {
  return (
    <HRShell>
      <AttendancePage />
    </HRShell>
  );
}
