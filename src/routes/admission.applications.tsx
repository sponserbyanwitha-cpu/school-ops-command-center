import { createFileRoute } from "@tanstack/react-router";
import { ReceivedApplications } from "@/components/sales/admissions/applications";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admission/applications")({
  head: pageHead("Received Applications", "Check every admission form that has been filled in and submitted."),
  component: ApplicationsPage,
});

function ApplicationsPage() {
  return <ReceivedApplications />;
}
