import { createFileRoute } from "@tanstack/react-router";
import { HRModule } from "@/components/hr/HRModule";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/hr/")({
  head: pageHead("HR", "Manager Edu HR module — staff requests and payroll."),
  component: HRModule,
});
