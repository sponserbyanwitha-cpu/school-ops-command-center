import { useMemo, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarDays, Plus, Video, X } from "lucide-react";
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
    <section aria-labelledby="calls-title" className="relative flex h-full flex-col">
      <div className="shrink-0 px-4 pt-4 pb-2">
        <h2 id="calls-title" className="text-2xl font-bold">Calls</h2>
        <p className="wa-muted text-xs">{scheduledCount} scheduled video meetings</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-20">
        {sorted.map((meeting) => (
          <article key={meeting.id} className="wa-row flex items-center gap-3 px-4 py-3">
            <span className="wa-avatar grid size-12 shrink-0 place-items-center rounded-full"><Video className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <h3 className={meeting.status === "scheduled" ? "truncate text-[15px] font-medium" : "wa-muted truncate text-[15px] font-medium line-through"}>{meeting.title}</h3>
              <p className="wa-muted truncate text-sm">{formatMeetingDate(meeting.date)}, {formatMeetingTime(meeting.time)} · {meeting.duration}</p>
              <p className="wa-muted truncate text-xs">{meeting.status === "scheduled" ? meeting.attendees : "Cancelled"}</p>
            </div>
            {meeting.status === "scheduled" && (
              <>
                <Link to="/workspace/video-conference" search={{ room: meeting.room }} aria-label={`Join ${meeting.title}`} className="wa-accent-text grid size-10 shrink-0 place-items-center rounded-full"><Video className="size-5" /></Link>
                <button type="button" onClick={() => cancelMeeting(meeting.id)} aria-label={`Cancel ${meeting.title}`} className="wa-muted grid size-10 shrink-0 place-items-center rounded-full"><X className="size-5" /></button>
              </>
            )}
          </article>
        ))}
        {meetings.length === 0 && <p className="wa-muted p-8 text-center text-sm">No meetings yet. Schedule your first team meeting.</p>}
      </div>
      <button type="button" aria-label="Schedule meeting" onClick={() => setOpen(true)} className="wa-accent absolute right-4 bottom-4 grid size-14 place-items-center rounded-2xl shadow-lg"><Plus className="size-6" /></button>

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
    </section>
  );
}
