import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { Meetings } from "@/modules/workspace/Meetings";

export const Route = createFileRoute("/workspace/meetings")({
  head: pageHead("Workspace Meetings", "Schedule, review and join school team meetings from Manager Edu Workspace."),
  component: Meetings,
});
