import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { Updates } from "@/modules/workspace/Updates";

export const Route = createFileRoute("/workspace/updates")({
  head: pageHead("Workspace Updates", "News and moments shared by your school team in Manager Edu Workspace."),
  component: Updates,
});
