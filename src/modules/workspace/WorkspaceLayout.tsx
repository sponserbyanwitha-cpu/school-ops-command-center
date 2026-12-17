import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { ArrowLeft, CircleDashed, MessageSquareText, Phone, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";

const tabs = [
  { to: "/workspace/chats", label: "Chats", icon: MessageSquareText },
  { to: "/workspace/updates", label: "Updates", icon: CircleDashed },
  { to: "/workspace/community", label: "Communities", icon: Users },
  { to: "/workspace/meetings", label: "Calls", icon: Phone },
] as const;

/** Pages reached from inside a tab: they get a back arrow instead of a place in the bottom bar. */
const subPages: Record<string, { title: string; back: "/workspace/chats" | "/workspace/meetings" }> = {
  "/workspace/leave-requests": { title: "Leave request", back: "/workspace/chats" },
  "/workspace/video-conference": { title: "Video call", back: "/workspace/meetings" },
};

export function WorkspaceLayout() {
  const { pathname } = useLocation();
  const subPage = subPages[pathname.replace(/\/$/, "")];

  return (
    <AppShell title="Workspace">
      <h1 className="sr-only">Workspace</h1>
      <div className="wa wa-phone mx-auto flex h-[760px] max-h-[85vh] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl border shadow-card">
        {subPage && (
          <div className="wa-bar flex shrink-0 items-center gap-4 px-4 py-3">
            <Link to={subPage.back} aria-label="Back" className="grid size-9 shrink-0 place-items-center rounded-full"><ArrowLeft className="size-5" /></Link>
            <h2 className="text-lg font-semibold">{subPage.title}</h2>
          </div>
        )}
        <div className={subPage ? "min-h-0 flex-1 overflow-y-auto p-3" : "min-h-0 flex-1 overflow-hidden"}>
          <Outlet />
        </div>
        <nav aria-label="Workspace" className="wa-nav flex shrink-0 px-1 pt-2 pb-2.5">
          {tabs.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs font-medium" activeProps={{ className: "wa-nav-on font-bold" }}>
              <span className="wa-nav-pill grid h-8 w-16 place-items-center rounded-full"><Icon className="size-5" /></span>
              <span className="truncate">{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </AppShell>
  );
}
