import { useMemo, useState } from "react";
import { Plus, Printer, CheckCircle2, XCircle, Trash2, GraduationCap } from "lucide-react";
import { useCloudState } from "@/lib/cloud-state";
import type { Agent, Lead } from "@/lib/sales-store";
import { Section } from "@/components/ui/page";
import { cn } from "@/lib/utils";
import { demoConcessions } from "./concessions";

type ConcessionType = "Percentage" | "Fixed Amount" | "Special Case";
type ConcessionStatus = "Pending" | "Approved" | "Rejected";

export type AgentConcession = {
  id: string;
  date: string;
  studentName: string;
  applicationNo: string;
  course: string;
  totalFees: number;
  type: ConcessionType;
  discount: number;
  netPayable: number;
  reason: string;
  status: ConcessionStatus;
  decidedAt: string;
};

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const today = () => new Date().toISOString().slice(0, 10);
const nowStamp = () => new Date().toISOString().replace("T", " ").slice(0, 16);

const inputCls =
  "mt-1 h-9 w-full rounded-lg border bg-background px-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

function computeNet(total: number, type: ConcessionType, discount: number): number {
  if (!total || !discount) return total || 0;
  if (type === "Percentage") return Math.max(0, Math.round(total * (1 - discount / 100)));
  if (type === "Fixed Amount") return Math.max(0, total - discount);
  return total;
}

function emptyForm() {
  return {
    studentName: "",
    applicationNo: "",
    course: "",
    totalFees: 0,
    type: "Percentage" as ConcessionType,
    discount: 0,
    reason: "",
  };
}

type FormState = ReturnType<typeof emptyForm>;

export function AgentConcessionPanel({ agent, leads }: { agent: Agent; leads: Lead[] }) {
  const [records, setRecords] = useCloudState<AgentConcession[]>(
    `agent.concessions.${agent.id}`,
    demoConcessions(agent.id),
  );
  const [form, setForm] = useState<FormState>(emptyForm);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const net = useMemo(
    () => computeNet(form.totalFees, form.type, form.discount),
    [form.totalFees, form.type, form.discount],
  );

  const nextId = `FC-${String(records.length + 1).padStart(4, "0")}`;
  const canSave = Boolean(form.studentName.trim() && form.course.trim() && form.reason.trim());

  const save = () => {
    if (!canSave) return;
    setRecords((prev) => [
      {
        ...form,
        id: nextId,
        date: today(),
        netPayable: net,
        status: "Pending",
        decidedAt: "",
      },
      ...prev,
    ]);
    setForm(emptyForm());
  };

  const decide = (id: string, status: ConcessionStatus) =>
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status, decidedAt: nowStamp() } : r)),
    );

  const remove = (id: string) => setRecords((prev) => prev.filter((r) => r.id !== id));

  const counts = useMemo(
    () => ({
      pending: records.filter((r) => r.status === "Pending").length,
      approved: records.filter((r) => r.status === "Approved").length,
      rejected: records.filter((r) => r.status === "Rejected").length,
      waived: records
        .filter((r) => r.status === "Approved")
        .reduce((s, r) => s + (r.totalFees - r.netPayable), 0),
    }),
    [records],
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="size-5" />
            </div>
            <div>
              <p className="text-sm font-bold">Raise a fee concession</p>
              <p className="text-xs text-muted-foreground">
                Concession {nextId} · dated {today()} · sent for approval
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-warning/15 px-3 py-1 font-semibold text-warning">
              {counts.pending} pending
            </span>
            <span className="rounded-full bg-success/10 px-3 py-1 font-semibold text-success">
              {counts.approved} approved
            </span>
            <span className="rounded-full bg-destructive/10 px-3 py-1 font-semibold text-destructive">
              {counts.rejected} rejected
            </span>
            <span className="rounded-full bg-secondary px-3 py-1 font-semibold text-secondary-foreground">
              {money(counts.waived)} waived
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs font-semibold">Student name</p>
            <input
              value={form.studentName}
              onChange={(e) => set("studentName", e.target.value)}
              placeholder="Full name"
              className={inputCls}
            />
          </div>
          <div>
            <p className="text-xs font-semibold">Application no.</p>
            <input
              value={form.applicationNo}
              onChange={(e) => set("applicationNo", e.target.value)}
              placeholder="APP-0000"
              className={inputCls}
            />
          </div>
          <div>
            <p className="text-xs font-semibold">Course / Programme</p>
            <input
              value={form.course}
              onChange={(e) => set("course", e.target.value)}
              placeholder="e.g. Full-Stack Development"
              className={inputCls}
            />
          </div>
          <div>
            <p className="text-xs font-semibold">Total fees (incl. GST)</p>
            <input
              type="number"
              min={0}
              value={form.totalFees || ""}
              onChange={(e) => set("totalFees", Number(e.target.value))}
              placeholder="0"
              className={inputCls}
            />
          </div>
          <div>
            <p className="text-xs font-semibold">Concession type</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {(["Percentage", "Fixed Amount", "Special Case"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => set("type", t)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                    form.type === t
                      ? "bg-primary-gradient text-primary-foreground shadow-glow"
                      : "border bg-background text-muted-foreground hover:bg-accent",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold">
              {form.type === "Percentage" ? "Discount (%)" : "Discount (₹)"}
            </p>
            <input
              type="number"
              min={0}
              value={form.discount || ""}
              onChange={(e) => set("discount", Number(e.target.value))}
              placeholder={form.type === "Percentage" ? "e.g. 10" : "e.g. 5000"}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <p className="text-xs font-semibold">Reason for the concession</p>
            <textarea
              value={form.reason}
              onChange={(e) => set("reason", e.target.value)}
              rows={2}
              placeholder="Explain why the concession is being requested…"
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={save}
            disabled={!canSave}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition",
              canSave
                ? "bg-primary-gradient text-primary-foreground shadow-glow hover:opacity-95"
                : "cursor-not-allowed bg-muted text-muted-foreground",
            )}
          >
            <Plus className="size-4" /> Save concession
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-lg border bg-card px-4 py-2 text-sm font-semibold hover:bg-accent"
          >
            <Printer className="size-4" /> Print
          </button>
          <span className="text-xs font-semibold">Net payable after discount: {money(net)}</span>
          {!canSave && (
            <span className="text-xs text-muted-foreground">
              Student name, course and reason are required.
            </span>
          )}
        </div>
      </div>

      <Section title="Concession requests by this agent">
        <div className="overflow-x-auto -m-5">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left font-medium">No.</th>
                <th className="px-3 py-3 text-left font-medium">Student</th>
                <th className="px-3 py-3 text-left font-medium">Course</th>
                <th className="px-3 py-3 text-right font-medium">Fee</th>
                <th className="px-3 py-3 text-right font-medium">Discount</th>
                <th className="px-3 py-3 text-right font-medium">Net payable</th>
                <th className="px-3 py-3 text-left font-medium">Status</th>
                <th className="px-5 py-3 text-left font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="row-fx border-t border-border">
                  <td className="px-5 py-3 font-semibold">{r.id}</td>
                  <td className="px-3 py-3">
                    <div className="font-medium">{r.studentName}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {r.applicationNo || "—"} · {r.date}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{r.course}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{money(r.totalFees)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {r.type === "Percentage" ? `${r.discount}%` : money(r.discount)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums font-semibold">
                    {money(r.netPayable)}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        r.status === "Approved"
                          ? "bg-success/10 text-success"
                          : r.status === "Rejected"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-warning/15 text-warning",
                      )}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => decide(r.id, "Approved")}
                        title="Approve"
                        className="rounded-lg border bg-background p-1.5 text-muted-foreground hover:border-success hover:text-success"
                      >
                        <CheckCircle2 className="size-3.5" />
                      </button>
                      <button
                        onClick={() => decide(r.id, "Rejected")}
                        title="Reject"
                        className="rounded-lg border bg-background p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
                      >
                        <XCircle className="size-3.5" />
                      </button>
                      <button
                        onClick={() => remove(r.id)}
                        title="Delete"
                        className="rounded-lg border bg-background p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    No concessions raised by this agent yet — use the form above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
