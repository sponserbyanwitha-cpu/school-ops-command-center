import type { AgentConcession } from "./agent-concession";

export const concessionKey = (agentId: string) => `agent.concessions.${agentId}`;

/** Approve or reject one request; the rest of the list is left as it was. */
export function decideConcession(
  records: AgentConcession[],
  id: string,
  status: "Approved" | "Rejected",
  at: string,
): AgentConcession[] {
  return records.map((r) => (r.id === id ? { ...r, status, decidedAt: at } : r));
}
