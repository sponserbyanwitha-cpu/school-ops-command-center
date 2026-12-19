import { createFileRoute } from "@tanstack/react-router";
import { AccessSetupPage } from "@/features/hr/access-setup";
import { HRShell } from "@/features/hr/shell";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/access")({
  head: pageHead("HR Access Setup", "Manage which modules each employee can open."),
  component: Page,
});

function Page() {
  return (
    <HRShell>
      <AccessSetupPage />
    </HRShell>
  );
}
