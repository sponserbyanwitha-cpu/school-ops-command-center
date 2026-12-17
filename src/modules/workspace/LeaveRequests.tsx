import { useState, type FormEvent } from "react";
import { CalendarOff, Plus, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCloudState } from "@/lib/cloud-state";
import { cn } from "@/lib/utils";
import { countLeaveDays, formatMeetingDate, leaveTypes, type LeaveRequest } from "./data";

const blank = { type: leaveTypes[0] ?? "", from: "", to: "", reason: "" };

export function LeaveRequests() {
  const [requests, setRequests] = useCloudState<LeaveRequest[]>("workspace.leaveRequests", []);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const days = countLeaveDays(form.from, form.to);
  const datesChosen = form.from !== "" && form.to !== "";
  const pending = requests.filter((request) => request.status === "Pending").length;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (days === 0 || !form.reason.trim()) return;
    const request: LeaveRequest = {
      id: `leave-${Date.now()}`,
      type: form.type,
      from: form.from,
      to: form.to,
      reason: form.reason.trim(),
      submittedOn: new Date().toISOString().slice(0, 10),
      status: "Pending",
    };
    setRequests((all) => [request, ...all]);
    setForm(blank);
    setOpen(false);
  }

  function withdraw(id: string) {
    setRequests((all) => all.map((request) => (request.id === id ? { ...request, status: "Withdrawn" } : request)));
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card/85 p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><CalendarOff className="size-5" /></span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold">Leave Request</h2>
            <p className="text-sm text-muted-foreground">{pending} pending · Apply for leave and keep track of your requests.</p>
          </div>
        </div>
        <Button onClick={() => setOpen(true)}><Plus />New leave request</Button>
      </section>

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">No leave requests yet. Apply for your first leave.</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card/85 shadow-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Leave type</th>
                <th className="px-3 py-3 text-left font-medium">Dates</th>
                <th className="px-3 py-3 text-right font-medium">Days</th>
                <th className="px-3 py-3 text-left font-medium">Reason</th>
                <th className="px-3 py-3 text-left font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id} className="border-t border-border align-top">
                  <td className="px-5 py-3 font-medium">{request.type}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">
                    {formatMeetingDate(request.from)}{request.to !== request.from && ` – ${formatMeetingDate(request.to)}`}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{countLeaveDays(request.from, request.to)}</td>
                  <td className="max-w-xs px-3 py-3 text-muted-foreground">{request.reason}</td>
                  <td className="px-3 py-3">
                    <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold", request.status === "Pending" ? "bg-warning/15 text-warning" : "bg-secondary text-muted-foreground")}>{request.status}</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {request.status === "Pending" && (
                      <Button size="sm" variant="outline" aria-label={`Withdraw ${request.type} from ${formatMeetingDate(request.from)}`} onClick={() => withdraw(request.id)}><Undo2 />Withdraw</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>New leave request</DialogTitle>
            <DialogDescription>Your request is saved in this browser and stays pending until you withdraw it.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4">
            <label className="grid gap-1.5 text-sm font-medium">Leave type
              <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-ring">
                {leaveTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium">From
                <Input required type="date" value={form.from} onChange={(event) => setForm({ ...form, from: event.target.value })} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">To
                <Input required type="date" min={form.from || undefined} value={form.to} onChange={(event) => setForm({ ...form, to: event.target.value })} />
              </label>
            </div>
            {datesChosen && (
              <p role="status" className={cn("text-sm", days === 0 ? "text-destructive" : "text-muted-foreground")}>
                {days === 0 ? "The last day cannot be before the first day." : `${days} ${days === 1 ? "day" : "days"} of leave`}
              </p>
            )}
            <label className="grid gap-1.5 text-sm font-medium">Reason
              <Textarea required maxLength={500} rows={3} value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} placeholder="e.g. Family function out of town" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Close</Button>
              <Button type="submit" disabled={days === 0 || !form.reason.trim()}>Submit request</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
