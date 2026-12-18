import { useCloudState } from "@/lib/cloud-state";
import type { Agent, Lead } from "@/lib/sales-store";
import { cn } from "@/lib/utils";
import type { AgentPayment } from "./agent-fees";
import type { AgentConcession } from "./agent-concession";
import type { Enquiry } from "../follow-up/follow-up-board";
import { AdmissionFormLink } from "./admission-form-link";
import { demoConcessions } from "./concessions";

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export type AgentPanelSummary = {
  booked: number;
  collected: number;
  outstanding: number;
  concessionsPending: number;
  concessionsApproved: number;
  waived: number;
  followUpsOpen: number;
  followUpsHot: number;
};

/** Reads one agent's fee, concession and follow-up records from browser-local storage. */
export function useAgentPanelSummary(agent: Agent, leads: Lead[]): AgentPanelSummary {
  const [payments] = useCloudState<AgentPayment[]>(`agent.fees.${agent.id}`, []);
  const [concessions] = useCloudState<AgentConcession[]>(`agent.concessions.${agent.id}`, demoConcessions(agent.id));
  const [enquiries] = useCloudState<Enquiry[]>(`followups.${agent.id}`, []);

  const own = leads.filter((l) => l.agentId === agent.id);
  const feeLeads = own.filter((l) => l.status === "Won" || l.status === "Qualified");
  const booked = feeLeads.reduce((s, l) => s + l.value, 0);
  const collected = payments.reduce((s, p) => s + p.amount, 0);

  return {
    booked,
    collected,
    outstanding: Math.max(0, booked - collected),
    concessionsPending: concessions.filter((c) => c.status === "Pending").length,
    concessionsApproved: concessions.filter((c) => c.status === "Approved").length,
    waived: concessions
      .filter((c) => c.status === "Approved")
      .reduce((s, c) => s + (c.totalFees - c.netPayable), 0),
    followUpsOpen: enquiries.filter((e) => !e.hidden && !e.outcome).length,
    followUpsHot: enquiries.filter((e) => !e.hidden && e.priority === "Hot").length,
  };
}

export function AgentPanelRow({
  agent,
  leads,
  selected,
  onSelect,
}: {
  agent: Agent;
  leads: Lead[];
  selected: boolean;
  onSelect: () => void;
}) {
  const s = useAgentPanelSummary(agent, leads);
  const initials = agent.name.split(" ").map((n) => n[0]).slice(0, 2).join("");

  return (
    <tr
      onClick={onSelect}
      className={cn(
        "row-fx cursor-pointer border-t border-border",
        selected && "bg-primary/5",
      )}
    >
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold",
              selected ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
            )}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="truncate font-medium">{agent.name}</div>
            <div className="text-[11px] text-muted-foreground">
              {agent.team} · {agent.id}{agent.id.startsWith("DEMO-") ? " · Demo" : ""}
            </div>
          </div>
        </div>
      </td>
      <td className="px-3 py-3 text-right tabular-nums">{money(s.booked)}</td>
      <td className="px-3 py-3 text-right tabular-nums text-success">{money(s.collected)}</td>
      <td className="px-3 py-3 text-right tabular-nums text-warning">{money(s.outstanding)}</td>
      <td className="px-3 py-3 text-center">
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
            s.concessionsPending ? "bg-warning/15 text-warning" : "bg-secondary text-secondary-foreground",
          )}
        >
          {s.concessionsPending} pending
        </span>
      </td>
      <td className="px-3 py-3 text-right tabular-nums">{money(s.waived)}</td>
      <td className="px-5 py-3 text-center">
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
            s.followUpsOpen ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground",
          )}
        >
          {s.followUpsOpen} open
        </span>
      </td>
      <td className="px-5 py-3"><AdmissionFormLink agentName={agent.name} /></td>
    </tr>
  );
}
