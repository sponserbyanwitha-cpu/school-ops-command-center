import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ApplicationForm } from "@/components/sales/admissions/application-form";
import { AdmissionsProvider } from "@/components/sales/admissions/context";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/skill-ai/apply")({
  head: pageHead("Skill AI Admission Form", "Complete your Skill AI admission application with student details, course preferences and documents."),
  component: AdmissionApplication,
});

function AdmissionApplication() {
  const [submitted, setSubmitted] = useState(false);
  return <AdmissionsProvider><main className="min-h-screen bg-background px-4 py-6 sm:px-6">
    <div className="mx-auto max-w-5xl">
      {submitted ? <div role="status" className="py-12 text-center"><h1 className="text-xl font-semibold">Skill AI application submitted</h1><p className="mt-3 text-sm text-muted-foreground">Your application has been saved on this device.</p></div>
        : <ApplicationForm onSubmitted={() => setSubmitted(true)} />}
    </div>
  </main></AdmissionsProvider>;
}