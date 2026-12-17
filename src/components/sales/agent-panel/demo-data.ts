import type { Agent, Lead } from "@/lib/sales-store";

const names = ["Neha Rao", "Arjun Patel", "Divya Reddy", "Vikram Singh", "Ishita Shah", "Rahul Nair", "Ananya Das", "Sahil Gupta", "Pooja Menon", "Aditya Kumar"];

export const DEMO_AGENTS: Agent[] = names.map((name, i) => ({
  id: `DEMO-AG-${i + 1}`, name, email: `demo.agent${i + 1}@example.com`,
  phone: `+91 90000 ${String(10000 + i)}`, team: i % 2 === 0 ? "Inside Sales" : "Field",
  joined: "2026-12-01", rating: 4.2, status: "Active",
}));

export function agentPanelData(agents: Agent[], leads: Lead[]) {
  const extras = DEMO_AGENTS.filter(d => !agents.some(a => a.id === d.id)).slice(0, Math.max(0, 10 - agents.length));
  const demoLeads: Lead[] = extras.map((agent, i) => ({
    id: `DEMO-LD-${agent.id}`, name: `Demo Student ${i + 1}`, phone: "+91 90000 20000",
    email: `demo.student${i + 1}@example.com`, source: "Referral", interest: "Full-Stack Development",
    status: "Qualified", value: 45000 + i * 5000, agentId: agent.id, uploadedAt: "2026-12-01",
  }));
  return { agents: [...agents, ...extras], leads: [...leads, ...demoLeads] };
}

export function admissionFormUrl(origin: string) {
  return new URL("/skill-ai/apply", origin).href;
}