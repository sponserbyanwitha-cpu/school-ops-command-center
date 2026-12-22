// @ts-nocheck — imported from another project with looser type settings
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Search, Star, Upload, X } from "lucide-react";
import { Section } from "@/components/ui/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSales, salesActions, agentStats } from "@/lib/sales-store";
import { cn } from "@/lib/utils";
import { pageHead } from "@/lib/page-head";
import { AgentQuickView } from "@/components/sales/agent-quick-view";
import { AgentLeadUpload } from "@/components/sales/agent-lead-upload";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/admission/agents/")({
  head: pageHead("Admission Agent Directory", "Manage admission agents, review team performance, and assign new counselors."),
  component: AgentsIndex,
});

export function AgentsIndex() {
  const state = useSales();
  const { agents } = state;
  const [q, setQ] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadAgentId, setUploadAgentId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => agents.filter((a) => a.name.toLowerCase().includes(q.toLowerCase())),
    [agents, q],
  );

  const openQuickView = (id: string) => setSelectedId(id);

  return (
    <div className="space-y-4">
      <Section
        title="All agents"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search agent" className="h-8 pl-8 text-xs w-56" />
            </div>
            <Button size="sm" className="gap-1.5" onClick={() => setShowAdd(true)}>
              <Plus className="size-4" /> Add agent
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => { setUploadAgentId(""); setShowUpload(true); }}>
              <Upload className="size-4" /> Upload Lead
            </Button>
          </div>
        }
      >
        <div className="text-[11px] text-muted-foreground mb-3">
          Single-click or double-click an agent to open its quick view. The full analysis report opens from inside the quick view.
        </div>
        <div className="overflow-x-auto -m-5">
          <table className="w-full text-sm select-none">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Agent</th>
                <th className="px-3 py-3 text-left font-medium">Team</th>
                <th className="px-3 py-3 text-right font-medium">Leads</th>
                <th className="px-3 py-3 text-right font-medium">Won</th>
                <th className="px-3 py-3 text-right font-medium">Revenue</th>
                <th className="px-5 py-3 text-left font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Rating</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => {
                const s = agentStats(state, a.id);
                return (
                  <tr
                    key={a.id}
                    onClick={() => openQuickView(a.id)}
                    onDoubleClick={() => openQuickView(a.id)}
                    className="border-t border-border hover:bg-secondary/40 cursor-pointer"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-primary/15 text-primary text-xs font-bold grid place-items-center">
                          {a.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div>
                          <div className="font-medium">{a.name}</div>
                          <div className="text-[11px] text-muted-foreground">{a.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">{a.team}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{s.leads}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{s.won}</td>
                    <td className="px-3 py-3 text-right tabular-nums font-semibold">₹{s.revenue.toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3">
                      <span className={cn(
                        "text-[11px] font-semibold px-2 py-0.5 rounded",
                        a.status === "Active" ? "bg-success/10 text-success"
                          : a.status === "On call" ? "bg-warning/15 text-warning-foreground"
                          : "bg-muted text-muted-foreground",
                      )}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-xs">
                        <Star className="size-3 fill-warning text-warning" /> {a.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 whitespace-nowrap"
                        aria-label={`Upload Lead for ${a.name}`}
                        onDoubleClick={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          setUploadAgentId(a.id);
                          setShowUpload(true);
                        }}
                      >
                        <Upload className="size-3.5" /> Upload Lead
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-10 text-center text-sm text-muted-foreground">No agents found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>

      {showAdd && <AddAgentDialog onClose={() => setShowAdd(false)} />}
      <Dialog open={showUpload} onOpenChange={setShowUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Lead</DialogTitle>
            <DialogDescription>Select an agent, then upload a CSV file to assign leads to them.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="upload-lead-agent" className="text-sm font-medium">Assign to agent</label>
              <select id="upload-lead-agent" value={uploadAgentId} onChange={(e) => setUploadAgentId(e.target.value)} className="w-full h-10 rounded-md border border-border bg-card px-3 text-sm">
                <option value="">Select an agent</option>
                {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name} · {agent.id}</option>)}
              </select>
            </div>
            <AgentLeadUpload agentId={uploadAgentId} onClose={() => setShowUpload(false)} />
          </div>
        </DialogContent>
      </Dialog>
      {selectedId && <AgentQuickView agentId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}

function AddAgentDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [team, setTeam] = useState("Inside Sales");

  const submit = () => {
    if (!name.trim() || !email.trim()) return;
    salesActions.addAgent({ name: name.trim(), email: email.trim(), phone: phone.trim(), team });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm grid place-items-center p-4">
      <div role="dialog" aria-modal="true" aria-label="Add new agent" className="bg-card border border-border rounded-xl shadow-card w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="text-sm font-semibold">Add new agent</h3>
          <button onClick={onClose} aria-label="Close" className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        </div>
        <div className="p-5 space-y-3">
          {[
            ["Full name", name, setName, "Aanya Kapoor"],
            ["Email", email, setEmail, "name@edusphere.io"],
            ["Phone", phone, setPhone, "+91 ..."],
          ].map(([l, v, sv, ph]) => (
            <div key={l as string} className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">{l as string}</label>
              <Input value={v as string} onChange={(e) => (sv as (s: string) => void)(e.target.value)} placeholder={ph as string} className="h-9 text-sm" />
            </div>
          ))}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Team</label>
            <select value={team} onChange={(e) => setTeam(e.target.value)} className="w-full h-9 rounded-md border border-border bg-card px-2 text-sm">
              <option>Inside Sales</option>
              <option>Field</option>
              <option>Pre-sales</option>
            </select>
          </div>
        </div>
        <div className="px-5 py-3 border-t border-border flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={submit} className="gap-1.5"><Plus className="size-4" /> Create agent</Button>
        </div>
      </div>
    </div>
  );
}
