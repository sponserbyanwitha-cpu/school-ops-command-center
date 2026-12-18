import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Eye, XCircle } from "lucide-react";
import { supabase } from "@/lib/local-app-state";
import { useSales } from "@/lib/sales-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { agentPanelData } from "@/components/sales/agent-panel/demo-data";
import type { AgentConcession } from "@/components/sales/agent-panel/agent-concession";
import { concessionKey, decideConcession, demoConcessions } from "@/components/sales/agent-panel/concessions";

type Row = AgentConcession & { agentId: string; agentName: string };

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const nowStamp = () => new Date().toISOString().replace("T", " ").slice(0, 16);
const discountText = (r: AgentConcession) => (r.type === "Percentage" ? `${r.discount}%` : money(r.discount));

function StatusPill({ status }: { status: AgentConcession["status"] }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        status === "Approved"
          ? "bg-success/10 text-success"
          : status === "Rejected"
            ? "bg-destructive/10 text-destructive"
            : "bg-warning/15 text-warning",
      )}
    >
      {status}
    </span>
  );
}

/** Every fee concession raised by an admission agent, in one list to approve, reject or open. */
export function FeeConcessionForm() {
  const sales = useSales();
  const agents = useMemo(() => agentPanelData(sales.agents, sales.leads).agents, [sales.agents, sales.leads]);
  const [byAgent, setByAgent] = useState<Record<string, AgentConcession[]>>({});
  const [viewing, setViewing] = useState<{ agentId: string; id: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      agents.map(async (a) => {
        const { data } = await supabase.from("app_state").select("value").eq("key", concessionKey(a.id)).maybeSingle();
        return [a.id, (data?.value as AgentConcession[] | undefined) ?? demoConcessions(a.id)] as const;
      }),
    ).then((entries) => {
      if (!cancelled) setByAgent(Object.fromEntries(entries));
    });
    return () => {
      cancelled = true;
    };
  }, [agents]);

  const rows = useMemo<Row[]>(
    () =>
      agents
        .flatMap((a) => (byAgent[a.id] ?? []).map((r) => ({ ...r, agentId: a.id, agentName: a.name })))
        .sort((x, y) => y.date.localeCompare(x.date)),
    [agents, byAgent],
  );

  const decide = (row: Row, status: "Approved" | "Rejected") => {
    const next = decideConcession(byAgent[row.agentId] ?? [], row.id, status, nowStamp());
    setByAgent((prev) => ({ ...prev, [row.agentId]: next }));
    void supabase.from("app_state").upsert({ key: concessionKey(row.agentId), value: next });
  };

  const open = viewing ? rows.find((r) => r.agentId === viewing.agentId && r.id === viewing.id) : undefined;
  const pending = rows.filter((r) => r.status === "Pending").length;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card shadow-card">
        <div className="border-b px-5 py-4">
          <p className="font-bold">Fees Concession</p>
          <p className="text-xs text-muted-foreground">
            {rows.length} request{rows.length === 1 ? "" : "s"} from agents · {pending} waiting for a decision
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-accent/40">
              <tr>
                {["No.", "Student", "Agent", "Course", "Discount", "Net payable", "Status", "Action"].map((l) => (
                  <th key={l} className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {l}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.agentId}-${r.id}`} className="row-fx border-b last:border-0">
                  <td className="px-4 py-3 font-semibold">{r.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.studentName}</p>
                    <p className="text-xs text-muted-foreground">{r.applicationNo || "—"} · {r.date}</p>
                  </td>
                  <td className="px-4 py-3">{r.agentName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.course}</td>
                  <td className="px-4 py-3 tabular-nums">{discountText(r)}</td>
                  <td className="px-4 py-3 font-bold tabular-nums">{money(r.netPayable)}</td>
                  <td className="px-4 py-3"><StatusPill status={r.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" disabled={r.status === "Approved"} onClick={() => decide(r, "Approved")}
                        className="h-8 gap-1 text-success hover:text-success">
                        <CheckCircle2 className="size-3.5" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" disabled={r.status === "Rejected"} onClick={() => decide(r, "Rejected")}
                        className="h-8 gap-1 text-destructive hover:text-destructive">
                        <XCircle className="size-3.5" /> Reject
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setViewing({ agentId: r.agentId, id: r.id })} className="h-8 gap-1">
                        <Eye className="size-3.5" /> View
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No fee concession requests yet. Agents raise them from the Agent Panel.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-lg">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle>Fee concession {open.id}</DialogTitle>
                <DialogDescription>Raised by {open.agentName} on {open.date}</DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {[
                  ["Student", open.studentName],
                  ["Application no.", open.applicationNo || "—"],
                  ["Course", open.course],
                  ["Concession type", open.type],
                  ["Total fees", money(open.totalFees)],
                  ["Discount", discountText(open)],
                  ["Net payable", money(open.netPayable)],
                  ["Decided on", open.decidedAt || "Not yet"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">Reason</dt>
                  <dd className="font-medium">{open.reason}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">Status</dt>
                  <dd className="mt-1"><StatusPill status={open.status} /></dd>
                </div>
              </dl>
              <div className="flex justify-end gap-2">
                <Button variant="outline" disabled={open.status === "Rejected"} onClick={() => decide(open, "Rejected")} className="text-destructive hover:text-destructive">
                  Reject
                </Button>
                <Button disabled={open.status === "Approved"} onClick={() => decide(open, "Approved")}>Approve</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
