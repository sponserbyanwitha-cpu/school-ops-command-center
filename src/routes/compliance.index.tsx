import { createFileRoute } from "@tanstack/react-router";
import { ClientHome } from "@/modules/compliance/screens/client/ClientPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/compliance/")({
  ssr: false,
  head: pageHead("Compliance Dashboard", "Client dashboard for service requests, invoices and renewal dates."),
  component: ClientHome,
});
