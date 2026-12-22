import { createFileRoute } from "@tanstack/react-router";
import { Inbox } from "lucide-react";
import { useMemo, useState } from "react";
import { pageHead } from "@/lib/page-head";
import { useSales } from "@/lib/sales-store";
import { Section } from "@/components/ui/page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AgentConcessionPanel } from "@/components/sales/agent-panel/agent-concession";
import { ReceivedApplications } from "@/components/sales/admissions/applications";
import { FollowUpBoard } from "@/components/sales/follow-up/follow-up-board";
import { agentPanelData } from "@/components/sales/agent-panel/demo-data";

export const Route = createFileRoute("/admission/agent-panel")({
  head: pageHead(
    "Agent Panel",
    "Every admission agent's open follow-ups, fee concession requests and received applications in one panel.",
  ),
  component: AgentPanelPage,
});

const TABS = [
  { key: "followup", label: "Follow Up" },
  { key: "concession", label: "Fees Concession" },
  { key: "applications", label: "Applications" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function AgentPanelPage() {
  const sales = useSales();
  const { agents, leads } = useMemo(() => agentPanelData(sales.agents, sales.leads), [sales.agents, sales.leads]);
  const [picked, setPicked] = useState("");
  const [tab, setTab] = useState<TabKey>("followup");

  const agent = useMemo(
    () => agents.find((a) => a.id === picked) ?? agents[0],
    [agents, picked],
  );
  const agentLeads = useMemo(
    () => (agent ? leads.filter((l) => l.agentId === agent.id) : []),
    [leads, agent],
  );

  if (!agent) {
    return (
      <Section title="Agent Panel">
        <div className="py-8 text-center text-sm text-muted-foreground">
          No agents yet — add one from Admission → Agents.
        </div>
      </Section>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold tracking-tight">Agent Panel</h2>
        <p className="text-xs text-muted-foreground">
          Follow-ups, fee concessions and received applications for every admission agent — pick an agent to work on their
          book.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
              {agent.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </div>
            <div>
              <select
                aria-label="Select agent"
                value={agent.id}
                onChange={(event) => setPicked(event.target.value)}
                className="max-w-full rounded-md border border-border bg-background px-2 py-1 text-sm font-semibold"
              >
                {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
              <div className="text-[11px] text-muted-foreground">
                {agent.team} · {agent.id} · {agentLeads.length} leads
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1 rounded-lg border bg-background p-1">
            {TABS.map((t) => (
              <Button
                key={t.key}
                variant="ghost"
                aria-pressed={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-semibold transition",
                  tab === t.key
                    ? "bg-primary-gradient text-primary-foreground shadow-glow"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {t.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {tab === "followup" && (
        <FollowUpBoard
          key={agent.id}
          agent={agent}
          leads={agentLeads}
          canAdd={false}
          actions={
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setTab("applications")}>
              <Inbox className="size-4" /> Received applications
            </Button>
          }
        />
      )}
      {tab === "concession" && <AgentConcessionPanel key={agent.id} agent={agent} leads={agentLeads} />}
      {tab === "applications" && <ReceivedApplications />}

    </div>
  );
}
