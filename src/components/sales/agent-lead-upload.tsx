import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { salesActions, type Lead } from "@/lib/sales-store";

type LeadRow = Omit<Lead, "id" | "uploadedAt" | "status">;

/**
 * Use the same CSV import and assignment from both agent entry points.
 * With onClose, the chosen file waits for Save and Cancel discards it.
 */
export function AgentLeadUpload({ agentId, children, onClose }: { agentId: string; children?: React.ReactNode; onClose?: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<LeadRow[] | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCsv(String(reader.result || ""));
      const count = `${rows.length} lead${rows.length === 1 ? "" : "s"}`;
      if (onClose) {
        setPending(rows);
        setMessage(rows.length ? `${count} ready from ${file.name}. Press Save to assign.` : "No leads found in this file.");
      } else {
        salesActions.uploadLeads(rows, agentId);
        setMessage(`${count} uploaded.`);
      }
      if (fileRef.current) fileRef.current.value = "";
    };
    reader.onerror = () => setMessage("Could not read this file. Please try again.");
    reader.readAsText(file);
  };

  return (
    <div className="rounded-lg border border-dashed border-border p-4">
      <div className="flex items-center gap-2 text-sm font-medium"><Upload className="size-4 text-primary" /> Upload leads to this agent</div>
      <p className="text-[11px] text-muted-foreground mt-1">CSV columns: name, phone, email, source, interest, value</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={!agentId} onClick={() => fileRef.current?.click()} className="gap-1.5">
          <Upload className="size-3.5" /> Upload CSV
        </Button>
        {children}
        <input ref={fileRef} aria-label="Lead CSV file" type="file" accept=".csv,text/csv" className="hidden" onChange={handleUpload} />
      </div>
      {message && <p role="status" className="mt-3 text-xs text-muted-foreground">{message}</p>}
      {onClose && (
        <div className="mt-4 flex justify-end gap-2 border-t border-border pt-3">
          <Button size="sm" variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            size="sm"
            disabled={!agentId || !pending?.length}
            onClick={() => {
              if (!pending?.length) return;
              salesActions.uploadLeads(pending, agentId);
              onClose();
            }}
          >
            Save
          </Button>
        </div>
      )}
    </div>
  );
}

function parseCsv(text: string): LeadRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return [];
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const idx = (k: string) => header.indexOf(k);
  return lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim());
    return {
      name: cols[idx("name")] || cols[0] || "Untitled",
      phone: cols[idx("phone")] || "",
      email: cols[idx("email")] || "",
      source: cols[idx("source")] || "Upload",
      interest: cols[idx("interest")] || "—",
      value: Number(cols[idx("value")] || 0) || 0,
    };
  });
}