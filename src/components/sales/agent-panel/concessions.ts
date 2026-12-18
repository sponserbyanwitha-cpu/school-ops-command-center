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

const SAMPLES: Omit<AgentConcession, "id">[] = [
  { date: "2026-12-16", studentName: "Riya Menon", applicationNo: "APP-2041", course: "Full-Stack Development", totalFees: 60000, type: "Percentage", discount: 10, netPayable: 54000, reason: "Sibling already enrolled", status: "Pending", decidedAt: "" },
  { date: "2026-12-15", studentName: "Karthik Iyer", applicationNo: "APP-2037", course: "Data Science", totalFees: 75000, type: "Fixed Amount", discount: 5000, netPayable: 70000, reason: "Early admission offer", status: "Pending", decidedAt: "" },
  { date: "2026-12-12", studentName: "Sneha Pillai", applicationNo: "APP-2029", course: "UI/UX Design", totalFees: 45000, type: "Percentage", discount: 15, netPayable: 38250, reason: "Merit scholarship", status: "Approved", decidedAt: "2026-12-13 10:20" },
  { date: "2026-12-10", studentName: "Mohammed Faiz", applicationNo: "APP-2018", course: "Digital Marketing", totalFees: 40000, type: "Fixed Amount", discount: 12000, netPayable: 28000, reason: "Asked for a larger discount than policy allows", status: "Rejected", decidedAt: "2026-12-11 16:05" },
  { date: "2026-12-17", studentName: "Lakshmi Reddy", applicationNo: "APP-2046", course: "Cloud Computing", totalFees: 80000, type: "Special Case", discount: 0, netPayable: 80000, reason: "Family financial hardship, needs review", status: "Pending", decidedAt: "" },
];

/** Sample request an agent starts with until real ones are saved for them. */
export function demoConcessions(agentId: string): AgentConcession[] {
  const n = [...agentId].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return [{ id: "FC-0001", ...SAMPLES[n % SAMPLES.length] }];
}
