import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { WorkspaceLayout } from "@/modules/workspace/WorkspaceLayout";

export const Route = createFileRoute("/workspace")({
  head: pageHead("Workspace", "School chats, community, meetings, leave requests and video conference in one workspace."),
  component: WorkspaceLayout,
});
