import { createFileRoute } from "@tanstack/react-router";
import { ClientProfile } from "@/modules/compliance/screens/client/ClientPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/compliance/profile")({
  ssr: false,
  head: pageHead("Compliance Client Profile", "Company profile and contact details for Compliance."),
  component: ClientProfile,
});
