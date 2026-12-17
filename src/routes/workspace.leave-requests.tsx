import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { LeaveRequests } from "@/modules/workspace/LeaveRequests";

export const Route = createFileRoute("/workspace/leave-requests")({
  head: pageHead("Leave Request", "Apply for leave and track your leave requests in Manager Edu Workspace."),
  component: LeaveRequests,
});
