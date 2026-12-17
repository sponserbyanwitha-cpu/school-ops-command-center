import { useCloudState } from "@/lib/cloud-state";
import { cn } from "@/lib/utils";

type ConcessionType = "Percentage" | "Fixed Amount" | "Special Case";
type ApproverKey = "salesHead" | "manager" | "director";
interface Signature { name: string; at: string }
interface ConcessionRecord {
  id: string;
  date: string;
  studentName: string;
  branch: string;
  applicationNo: string;
  contact: string;
  course: string;
  duration: string;
  startingDate: string;
  totalFees: number;
  amountPaid: number;
  type: ConcessionType;
  discount: number;
  netPayable: number;
  reason: string;
  studentSign: string;
  salesHead: Signature | null;
  manager: Signature | null;
  director: Signature | null;
}

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const nowStamp = () => new Date().toISOString().replace("T", " ").slice(0, 16);

const APPROVERS: { key: ApproverKey; title: string; short: string }[] = [
  { key: "salesHead", title: "Sales Head", short: "SH" },
  { key: "manager", title: "Manager", short: "F" },
  { key: "director", title: "Director & CEO", short: "CEO" },
];

export function FeeConcessionForm() {
  const [records, setRecords] = useCloudState<ConcessionRecord[]>("admission.fee-concessions", []);
  const sign = (id: string, key: ApproverKey) =>
    setRecords((prev) => prev.map((r) => (r.id === id
      ? { ...r, [key]: { name: "Praneeth", at: nowStamp() } } : r)));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card shadow-card">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <p className="font-bold">Saved Concessions</p>
            <p className="text-xs text-muted-foreground">{records.length} record{records.length === 1 ? "" : "s"} · approval needs all three signatures</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px]">
            <thead className="bg-accent/40">
              <tr>
                {["No.", "Student", "Course", "Type", "Discount", "Net Payable", "Approvals", "Status"].map((l) => (
                  <th key={l} className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => {
                const signed = [r.salesHead, r.manager, r.director].filter(Boolean).length;
                const approved = signed === 3;
                return (
                  <tr key={r.id} className="row-fx border-b last:border-0">
                    <td className="px-4 py-3 text-sm font-semibold">{r.id}</td>
                    <td className="px-4 py-3 text-sm">
                      <p className="font-medium">{r.studentName}</p>
                      <p className="text-xs text-muted-foreground">{r.branch || "—"}</p>
                    </td>
                    <td className="px-4 py-3 text-sm">{r.course}</td>
                    <td className="px-4 py-3 text-sm">{r.type}</td>
                    <td className="px-4 py-3 text-sm">{r.type === "Percentage" ? `${r.discount}%` : money(r.discount)}</td>
                    <td className="px-4 py-3 text-sm font-bold">{money(r.netPayable)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {APPROVERS.map((a) => (
                          <button key={a.key} onClick={() => sign(r.id, a.key)} title={`Sign as ${a.title}`}
                            className={cn("size-6 rounded-full border text-[10px] font-bold transition",
                              r[a.key] ? "border-success bg-success/10 text-success" : "border-border text-muted-foreground hover:border-skill-accent hover:text-skill-accent")}>
                            {a.short}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        approved ? "bg-success/10 text-success" : "bg-warning/15 text-warning")}>
                        {approved ? "Approved" : `Pending (${signed}/3)`}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {records.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-muted-foreground">No concessions saved yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
