import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { Community } from "@/modules/workspace/Community";

export const Route = createFileRoute("/workspace/community")({
  head: pageHead("School Community", "Share school updates, ideas and staff community posts in Manager Edu."),
  component: Community,
});
