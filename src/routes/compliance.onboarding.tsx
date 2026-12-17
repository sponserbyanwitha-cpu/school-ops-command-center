import { createFileRoute } from "@tanstack/react-router";
import { ClientOnboarding } from "@/modules/compliance/screens/client/ClientPages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/compliance/onboarding")({
  ssr: false,
  head: pageHead("Compliance Company Onboarding", "Company details and documents for Compliance onboarding."),
  component: ClientOnboarding,
});
