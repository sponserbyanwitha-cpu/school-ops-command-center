import { useMemo, useState } from "react";
import { Plus, Trash2, Wallet, CircleDollarSign, BadgeIndianRupee, TrendingUp } from "lucide-react";
import { useCloudState } from "@/lib/cloud-state";
import type { Agent, Lead } from "@/lib/sales-store";
import { Section, StatCard } from "@/components/ui/page";
import { cn } from "@/lib/utils";

export type AgentPayment = {
  id: string;
  leadId: string;
  amount: number;
  date: string;
  reference: string;
};

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const today = () => new Date().toISOString().slice(0, 10);

const inputCls =
  "mt-1 h-9 w-full rounded-lg border bg-background px-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

export function AgentFeesPanel({ agent, leads }: { agent: Agent; leads: Lead[] }) {
  const [payments, setPayments] = useCloudState<AgentPayment[]>(`agent.fees.${agent.id}`, []);
  const [leadId, setLeadId] = useState("");
  const [amount, setAmount] = useState(0);
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(today);

  // Only students who are qualified or admitted carry a fee obligation.
  const rows = useMemo(
    () =>
      leads
        .filter((l) => l.status === "Won" || l.status === "Qualified")
        .map((l) => {
          const paid = payments
            .filter((p) => p.leadId === l.id)
            .reduce((s, p) => s + p.amount, 0);
          return { lead: l, paid, balance: Math.max(0, l.value - paid) };
        }),
    [leads, payments],
  );

  const totals = useMemo(() => {
    const fee = rows.reduce((s, r) => s + r.lead.value, 0);
    const collected = rows.reduce((s, r) => s + r.paid, 0);
    return {
      fee,
      collected,
      outstanding: Math.max(0, fee - collected),
      rate: fee ? Math.round((collected / fee) * 100) : 0,
    };
  }, [rows]);

  const canAdd = Boolean(leadId && amount > 0);

  const add = () => {
    if (!canAdd) return;
    setPayments((prev) => [
      {
        id: crypto.randomUUID(),
        leadId,
        amount,
        date: date || today(),
        reference: reference.trim() || "Cash",
      },
      ...prev,
    ]);
    setLeadId("");
    setAmount(0);
    setReference("");
  };

  const remove = (id: string) => setPayments((prev) => prev.filter((p) => p.id !== id));

  const nameOf = (id: string) => leads.find((l) => l.id === id)?.name ?? id;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total fees booked" value={money(totals.fee)} icon={BadgeIndianRupee} />
        <StatCard label="Collected" value={money(totals.collected)} icon={CircleDollarSign} accent="success" />
        <StatCard label="Outstanding" value={money(totals.outstanding)} icon={Wallet} accent="warning" />
        <StatCard label="Collection rate" value={`${totals.rate}%`} icon={TrendingUp} accent="primary" />
      </div>

      <Section title="Record a fee payment">
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs font-semibold">Student</p>
            <select
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
              className={cn(inputCls, "mt-1")}
            >
              <option value="">Select student…</option>
              {rows.map((r) => (
                <option key={r.lead.id} value={r.lead.id}>
                  {r.lead.name} — {money(r.balance)} due
                </option>
              ))}
            </select>
          </div>
          <div>
            <p className="text-xs font-semibold">Amount</p>
            <input
              type="number"
              min={0}
              value={amount || ""}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="0"
              className={inputCls}
            />
          </div>
          <div>
            <p className="text-xs font-semibold">Date</p>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
          </div>
          <div>
            <p className="text-xs font-semibold">Reference / Mode</p>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="UPI, UON, Cash…"
              className={inputCls}
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={add}
            disabled={!canAdd}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition",
              canAdd
                ? "bg-primary-gradient text-primary-foreground shadow-glow hover:opacity-95"
                : "cursor-not-allowed bg-muted text-muted-foreground",
            )}
          >
            <Plus className="size-4" /> Add payment
          </button>
          {!canAdd && (
            <span className="text-xs text-muted-foreground">
              Pick a student and enter an amount above zero.
            </span>
          )}
        </div>
      </Section>

      <Section title="Fee ledger">
        <div className="overflow-x-auto -m-5">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Student</th>
                <th className="px-3 py-3 text-left font-medium">Course</th>
                <th className="px-3 py-3 text-right font-medium">Fee</th>
                <th className="px-3 py-3 text-right font-medium">Paid</th>
                <th className="px-3 py-3 text-right font-medium">Balance</th>
                <th className="px-5 py-3 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.lead.id} className="row-fx border-t border-border">
                  <td className="px-5 py-3">
                    <div className="font-medium">{r.lead.name}</div>
                    <div className="text-[11px] text-muted-foreground">{r.lead.phone}</div>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{r.lead.interest}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{money(r.lead.value)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{money(r.paid)}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{money(r.balance)}</td>
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        r.balance === 0 && r.paid > 0
                          ? "bg-success/10 text-success"
                          : r.paid > 0
                            ? "bg-warning/15 text-warning"
                            : "bg-secondary text-secondary-foreground",
                      )}
                    >
                      {r.balance === 0 && r.paid > 0 ? "Paid" : r.paid > 0 ? "Partial" : "Pending"}
                    </span>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    No students are ready for fees yet — qualified and admitted leads appear here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Payment history">
        <div className="overflow-x-auto -m-5">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Date</th>
                <th className="px-3 py-3 text-left font-medium">Student</th>
                <th className="px-3 py-3 text-left font-medium">Reference</th>
                <th className="px-3 py-3 text-right font-medium">Amount</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="row-fx border-t border-border">
                  <td className="px-5 py-3 text-muted-foreground">{p.date}</td>
                  <td className="px-3 py-3 font-medium">{nameOf(p.leadId)}</td>
                  <td className="px-3 py-3 text-muted-foreground">{p.reference}</td>
                  <td className="px-3 py-3 text-right tabular-nums font-semibold">{money(p.amount)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => remove(p.id)}
                      aria-label="Delete payment"
                      className="rounded-lg border bg-background p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    No payments recorded for this agent yet.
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
