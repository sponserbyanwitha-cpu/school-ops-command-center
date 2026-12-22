import { useMemo, useState } from "react";
import { Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/page";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAdmissions } from "./context";
import { ApplicationForm } from "./application-form";
import type { Application } from "./model";

const statusClass = (status: Application["status"]) =>
  status === "Approved"
    ? "bg-success/10 text-success"
    : status === "Corrections Required"
      ? "bg-destructive/10 text-destructive"
      : "bg-warning/15 text-warning";

/** Every submitted admission form, newest first, with the full form one click away. */
export function ReceivedApplications() {
  const { state, ready } = useAdmissions();
  const [q, setQ] = useState("");
  const [viewingId, setViewingId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return [...state.applications]
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .filter((a) =>
        !t || [a.dossier.name, a.dossier.applicationNo, a.dossier.mobile, a.dossier.course].some((v) => v.toLowerCase().includes(t)),
      );
  }, [state.applications, q]);
  const viewing = state.applications.find((a) => a.id === viewingId);

  return (
    <Section
      title={`Received applications (${state.applications.length})`}
      action={
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search applications" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student or application no" className="h-8 w-64 max-w-full pl-8 text-xs" />
        </div>
      }
    >
      <div className="-m-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-5 py-3 text-left font-medium">Application no</th>
              <th className="px-3 py-3 text-left font-medium">Student</th>
              <th className="px-3 py-3 text-left font-medium">Course</th>
              <th className="px-3 py-3 text-left font-medium">Mobile</th>
              <th className="px-3 py-3 text-left font-medium">Received</th>
              <th className="px-3 py-3 text-left font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-t border-border">
                <td className="whitespace-nowrap px-5 py-3 font-medium">{a.dossier.applicationNo}</td>
                <td className="px-3 py-3">
                  <div className="font-medium">{a.dossier.name}</div>
                  <div className="text-[11px] text-muted-foreground">{a.dossier.email}</div>
                </td>
                <td className="px-3 py-3 text-muted-foreground">{a.dossier.course}</td>
                <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">{a.dossier.mobile}</td>
                <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">
                  {new Date(a.submittedAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}
                </td>
                <td className="px-3 py-3">
                  <span className={cn("whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold", statusClass(a.status))}>{a.status}</span>
                </td>
                <td className="px-5 py-3 text-right">
                  <Button size="sm" variant="outline" className="gap-1.5" aria-label={`View application of ${a.dossier.name}`} onClick={() => setViewingId(a.id)}>
                    <Eye className="size-3.5" /> View
                  </Button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">
                  {!ready ? "Loading applications…" : state.applications.length ? "No applications match this search." : "No applications received yet. Forms sent with “Send form” appear here once submitted."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(viewing)} onOpenChange={(open) => !open && setViewingId(null)}>
        <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{viewing?.dossier.name}</DialogTitle>
            <DialogDescription>{viewing?.dossier.applicationNo} · {viewing?.status}</DialogDescription>
          </DialogHeader>
          {viewing && <ApplicationForm key={viewing.id} initial={viewing.dossier} readonly />}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
