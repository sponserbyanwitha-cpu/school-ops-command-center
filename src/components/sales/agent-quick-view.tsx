// @ts-nocheck — imported from another project with looser type settings
import { useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Mail, Phone, Plus, Star, UserMinus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSales, salesActions, agentStats } from "@/lib/sales-store";
import { cn } from "@/lib/utils";
import { AgentLeadUpload } from "@/components/sales/agent-lead-upload";

type Props = {
  agentId: string;
  onClose: () => void;
  /** Hide the "Open full analysis" button when already on that page. */
  showFullAnalysis?: boolean;
};

export function AgentQuickView({ agentId, onClose, showFullAnalysis = true }: Props) {
  const state = useSales();
  const agent = state.agents.find((a) => a.id === agentId);
  const navigate = useNavigate();
  const openedAt = useRef(Date.now());

  if (!agent) return null;
  const s = agentStats(state, agentId);
  const agentLeads = state.leads.filter((l) => l.agentId === agentId);
  const unassignedLeads = state.leads.filter((l) => !l.agentId);
  const agentCalls = state.calls.filter((c) => c.agentId === agentId);

  const handleBackdropClick = () => {
    // The second click of a double-click lands on the backdrop, so a close
    // that arrives straight after opening is part of the same gesture.
    if (Date.now() - openedAt.current < 400) return;
    onClose();
  };

  const addSampleLead = () => {
    const n = agentLeads.length + 1;
    salesActions.uploadLeads(
      [{
        name: `Sample Lead ${n}`,
        phone: "+91 90000 00000",
        email: `lead${n}@parent.in`,
        source: "Manual",
        interest: "Grade 5",
        value: 50000,
      }],
      agentId,
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm" onClick={handleBackdropClick}>
      <aside
        className="absolute bottom-4 right-4 top-[var(--quick-view-top,5rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl border border-border bg-card shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-card">
          <h3 className="text-sm font-semibold">Agent quick view</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        </div>
        <div className="p-5 space-y-5">
          <div className="flex items-center gap-3">
            <div className="size-12 rounded-full bg-primary/15 text-primary text-sm font-bold grid place-items-center">
              {agent.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{agent.name}</div>
              <div className="text-xs text-muted-foreground truncate">{agent.team} · joined {agent.joined}</div>
              <div className="mt-1 inline-flex items-center gap-1 text-xs">
                <Star className="size-3 fill-warning text-warning" /> {agent.rating.toFixed(1)} rating
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground"><Mail className="size-3.5" /> {agent.email}</div>
            <div className="flex items-center gap-2 text-muted-foreground"><Phone className="size-3.5" /> {agent.phone}</div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              ["Leads", s.leads], ["Calls", s.calls], ["Won", s.won], ["Win %", `${s.winRate}%`],
            ].map(([l, v]) => (
              <div key={l as string} className="rounded-lg border border-border bg-secondary/40 p-2.5">
                <div className="text-[10px] uppercase text-muted-foreground">{l}</div>
                <div className="text-base font-semibold">{v}</div>
              </div>
            ))}
          </div>

          <AgentLeadUpload agentId={agentId}>
              <Button size="sm" onClick={addSampleLead} className="gap-1.5">
                <Plus className="size-3.5" /> Add sample
              </Button>
          </AgentLeadUpload>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Recent call history</div>
            <ul className="divide-y divide-border">
              {agentCalls.slice(-5).reverse().map((c) => {
                const lead = state.leads.find((l) => l.id === c.leadId);
                return (
                  <li key={c.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium">{lead?.name ?? c.leadId}</div>
                      <div className="text-[11px] text-muted-foreground">{new Date(c.at).toLocaleString()}</div>
                    </div>
                    <span className={cn(
                      "text-[10px] font-semibold px-2 py-0.5 rounded",
                      c.outcome === "Won" ? "bg-success/10 text-success"
                        : c.outcome === "Lost" ? "bg-destructive/10 text-destructive"
                        : "bg-secondary text-secondary-foreground",
                    )}>{c.outcome}</span>
                  </li>
                );
              })}
              {agentCalls.length === 0 && <li className="py-3 text-xs text-muted-foreground">No calls yet.</li>}
            </ul>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Assigned leads ({agentLeads.length})</div>
            <ul className="divide-y divide-border max-h-72 overflow-y-auto">
              {[...agentLeads].reverse().map((l) => (
                <li key={l.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{l.name}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{l.source} · {l.interest} · {l.status}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0 gap-1 text-destructive hover:text-destructive"
                    aria-label={`Unassign ${l.name}`}
                    onClick={() => salesActions.unassignLead(l.id)}
                  >
                    <UserMinus className="size-3.5" /> Unassign
                  </Button>
                </li>
              ))}
              {agentLeads.length === 0 && <li className="py-3 text-xs text-muted-foreground">No leads assigned.</li>}
            </ul>
          </div>

          {unassignedLeads.length > 0 && (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Unassigned leads ({unassignedLeads.length})</div>
              <ul className="divide-y divide-border max-h-56 overflow-y-auto">
                {unassignedLeads.map((l) => (
                  <li key={l.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{l.name}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{l.source} · {l.interest}</div>
                    </div>
                    <Button size="sm" variant="outline" className="shrink-0" aria-label={`Assign ${l.name}`} onClick={() => salesActions.assignLead(l.id, agentId)}>
                      Assign
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {showFullAnalysis && (
            <Button className="w-full gap-1.5" onClick={() => navigate({ to: "/admission/agents/$id", params: { id: agentId } })}>
              <Users className="size-4" /> Open full analysis
            </Button>
          )}
        </div>
      </aside>
    </div>
  );
}

