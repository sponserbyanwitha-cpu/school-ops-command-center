import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { salesActions, type Lead } from "@/lib/sales-store";

/** Use the same CSV import and assignment from both agent entry points. */
export function AgentLeadUpload({ agentId, children }: { agentId: string; children?: React.ReactNode }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCsv(String(reader.result || ""));
      salesActions.uploadLeads(rows, agentId);
      setMessage(`${rows.length} lead${rows.length === 1 ? "" : "s"} uploaded.`);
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
    </div>
  );
}

function parseCsv(text: string): Array<Omit<Lead, "id" | "uploadedAt" | "status">> {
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