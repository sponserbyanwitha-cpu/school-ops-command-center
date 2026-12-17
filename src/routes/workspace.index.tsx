import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/workspace/")({
  beforeLoad: () => {
    throw redirect({ to: "/workspace/chats", replace: true });
  },
  head: pageHead("Workspace", "Open school chats, community, meetings and video conference in Manager Edu."),
});
