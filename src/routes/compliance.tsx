import { createFileRoute } from "@tanstack/react-router";
import { ComplianceLayout } from "@/modules/compliance/components/ComplianceLayout";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/compliance")({ssr:false,head:pageHead("Compliance","Client compliance services, requests and company documents."),component:ComplianceLayout});
