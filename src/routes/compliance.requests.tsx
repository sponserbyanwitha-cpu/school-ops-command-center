import { createFileRoute } from "@tanstack/react-router";
import { ClientRequests } from "@/modules/compliance/screens/client/ClientPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/compliance/requests")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): {new?: string | undefined} => ({new: search["new"] === "1" ? "1" : undefined}),
  head: pageHead("Compliance Requests", "Create and track Compliance service requests."),
  component: ClientRequests,
});
