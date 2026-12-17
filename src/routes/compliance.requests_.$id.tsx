import { createFileRoute } from "@tanstack/react-router";
import AssignmentDetail from "@/modules/compliance/screens/shared/AssignmentDetail";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/compliance/requests_/$id")({
  ssr: false,
  head: pageHead("Compliance Request Details", "Compliance request tracking, documents, invoices and messages."),
  component: AssignmentDetail,
});
