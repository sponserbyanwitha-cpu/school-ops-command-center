import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { Chats } from "@/modules/workspace/Chats";

export const Route = createFileRoute("/workspace/chats")({
  head: pageHead("Workspace Chats", "School team and direct conversations in the Manager Edu workspace."),
  component: Chats,
});
