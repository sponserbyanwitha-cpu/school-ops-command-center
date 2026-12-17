import { useMemo, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Clock3, Plus, Users, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCloudState } from "@/lib/cloud-state";
import { formatMeetingDate, formatMeetingTime, initialMeetings, makeRoomCode, type Meeting } from "./data";

const blankMeeting = { title: "", date: "", time: "", duration: "30 minutes", attendees: "" };

export function Meetings() {
  const [meetings, setMeetings] = useCloudState("workspace.meetings", initialMeetings);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blankMeeting);
  const sorted = useMemo(() => [...meetings].sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)), [meetings]);
  const scheduledCount = meetings.filter((meeting) => meeting.status === "scheduled").length;

  function schedule(event: FormEvent) {
    event.preventDefault();
    const meeting: Meeting = { id: `meeting-${Date.now()}`, ...form, title: form.title.trim(), attendees: form.attendees.trim(), room: makeRoomCode(form.title), status: "scheduled" };
    setMeetings((all) => [...all, meeting]);
    setForm(blankMeeting);
    setOpen(false);
  }

  function cancelMeeting(id: string) {
    setMeetings((all) => all.map((meeting) => meeting.id === id ? { ...meeting, status: "cancelled" } : meeting));
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card/85 p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><CalendarDays className="size-5" /></span>
          <div>
            <h2 className="text-lg font-bold">Meetings</h2>
            <p className="text-sm text-muted-foreground">{scheduledCount} scheduled · Plan your team's next conversation.</p>
          </div>
        </div>
        <Button onClick={() => setOpen(true)}><Plus />Schedule meeting</Button>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {sorted.map((meeting) => (
          <article key={meeting.id} className="rounded-2xl border border-border bg-card/85 p-5 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Video className="size-5" /></span>
                <div className="min-w-0">
                  <h3 className="font-bold leading-5">{meeting.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Room: {meeting.room}</p>
                </div>
              </div>
              <span className={meeting.status === "scheduled" ? "rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success" : "rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-muted-foreground"}>{meeting.status === "scheduled" ? "Scheduled" : "Cancelled"}</span>
            </div>
            <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <p className="flex items-center gap-2 text-muted-foreground"><CalendarDays className="size-4 text-primary" />{formatMeetingDate(meeting.date)}</p>
              <p className="flex items-center gap-2 text-muted-foreground"><Clock3 className="size-4 text-primary" />{formatMeetingTime(meeting.time)} · {meeting.duration}</p>
              <p className="flex items-center gap-2 text-muted-foreground sm:col-span-2"><Users className="size-4 text-primary" />{meeting.attendees}</p>
            </div>
            {meeting.status === "scheduled" && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                <Button asChild><Link to="/workspace/video-conference" search={{ room: meeting.room }}><Video />Join meeting</Link></Button>
                <Button variant="outline" onClick={() => cancelMeeting(meeting.id)}><X />Cancel</Button>
              </div>
            )}
          </article>
        ))}
      </div>
      {meetings.length === 0 && <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">No meetings yet. Schedule your first team meeting.</div>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Schedule a meeting</DialogTitle>
            <DialogDescription>Create a browser-local meeting and open its video room when it is time.</DialogDescription>
          </DialogHeader>
          <form onSubmit={schedule} className="grid gap-4">
            <label className="grid gap-1.5 text-sm font-medium">Meeting title
              <Input required maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Department planning" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium">Date
                <Input required type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">Time
                <Input required type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} />
              </label>
            </div>
            <label className="grid gap-1.5 text-sm font-medium">Duration
              <select value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-1 focus:ring-ring">
                <option>15 minutes</option><option>30 minutes</option><option>45 minutes</option><option>60 minutes</option><option>90 minutes</option>
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Attendees or team
              <Input required maxLength={160} value={form.attendees} onChange={(event) => setForm({ ...form, attendees: event.target.value })} placeholder="e.g. Admissions Team" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Close</Button>
              <Button type="submit"><CalendarDays />Schedule meeting</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
