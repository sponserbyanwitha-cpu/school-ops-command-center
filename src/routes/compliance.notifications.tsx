import { createFileRoute } from "@tanstack/react-router";
import NotificationsPage from "@/modules/compliance/screens/shared/NotificationsPage";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/compliance/notifications")({
  ssr: false,
  head: pageHead("Compliance Notifications", "Compliance client request and renewal notifications."),
  component: NotificationsPage,
});
