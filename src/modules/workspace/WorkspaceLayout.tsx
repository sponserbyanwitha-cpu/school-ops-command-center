import { Outlet } from "@tanstack/react-router";
import { AppWindow, HardDrive } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ModuleTabs, type ModuleTab } from "@/components/ModuleTabs";

const tabs: ModuleTab[] = [
  { to: "/workspace/chats", label: "Chats" },
  { to: "/workspace/community", label: "Community" },
  { to: "/workspace/meetings", label: "Meetings" },
  { to: "/workspace/leave-requests", label: "Leave Request" },
  { to: "/workspace/video-conference", label: "Video Conference", search: { room: "" } },
];

export function WorkspaceLayout() {
  return (
    <AppShell title="Workspace">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
            <AppWindow className="size-6" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Workspace</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">Conversations, community and meetings for your school team.</p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <HardDrive className="size-3.5" /> Browser-local workspace
        </span>
      </div>
      <ModuleTabs tabs={tabs} label="Workspace communication pages" />
      <div className="pt-6">
        <Outlet />
      </div>
    </AppShell>
  );
}
