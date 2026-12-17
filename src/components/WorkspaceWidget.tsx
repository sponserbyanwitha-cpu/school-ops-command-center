import { Link } from "@tanstack/react-router";
import { AppWindow, GripHorizontal, MessageCircle, Minus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";

import { Chats } from "@/modules/workspace/Chats";
import { Button } from "@/components/ui/button";

const WIDTH = 380;
const MARGIN = 12;

// Each page mounts its own AppShell, so the window's open state, position and
// state lives at module level to survive page changes.
let isOpen = false;
let savedPos: { x: number; y: number } | null = null;
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function setWorkspaceOpen(next: boolean | ((open: boolean) => boolean)) {
  isOpen = typeof next === "function" ? next(isOpen) : next;
  listeners.forEach((fn) => fn());
}
export function useWorkspaceOpen() {
  return useSyncExternalStore(subscribe, () => isOpen, () => false);
}


/** Floating, draggable Workspace window opened from the header (chat-widget style). */
export function WorkspaceWidget({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const [pos, setPosState] = useState(savedPos);
  const setPos = useCallback((next: typeof savedPos | ((p: typeof savedPos) => typeof savedPos)) => {
    setPosState((p) => {
      savedPos = typeof next === "function" ? next(p) : next;
      return savedPos;
    });
  }, []);
  const [minimized, setMinimized] = useState(false);
  const clamp = useCallback((x: number, y: number) => {
    const el = panelRef.current;
    const w = el?.offsetWidth ?? WIDTH;
    const h = el?.offsetHeight ?? 400;
    return {
      x: Math.min(Math.max(MARGIN, x), Math.max(MARGIN, window.innerWidth - w - MARGIN)),
      y: Math.min(Math.max(MARGIN, y), Math.max(MARGIN, window.innerHeight - h - MARGIN)),
    };
  }, []);

  // First open: dock it bottom-right like a chat window.
  useEffect(() => {
    if (!open) return;
    const next = clamp(pos?.x ?? window.innerWidth - WIDTH - 24, pos?.y ?? window.innerHeight - 560);
    if (!pos || next.x !== pos.x || next.y !== pos.y) setPos(next);
  }, [open, pos, clamp, setPos]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => setPos((p) => (p ? clamp(p.x, p.y) : p));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, clamp, onClose, setPos]);

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button, a")) return;
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    drag.current = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    setPos(clamp(e.clientX - drag.current.dx, e.clientY - drag.current.dy));
  }
  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }

  if (!open || !pos) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Workspace"
      className="workspace-widget"
      style={{ left: pos.x, top: pos.y, width: WIDTH }}
    >
      <div
        className="workspace-widget-head"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        title="Drag to move"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
          <MessageCircle className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-tight">Workspace</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <GripHorizontal className="size-3" /> Drag to move
          </p>
        </div>
        <Button asChild variant="ghost" size="icon" className="glass-icon glass-icon-sm">
          <Link to="/workspace" onClick={onClose} aria-label="Open full workspace" title="Open full workspace"><AppWindow className="size-4" /></Link>
        </Button>
        <Button variant="ghost" size="icon" className="glass-icon glass-icon-sm" aria-label={minimized ? "Expand" : "Minimize"} onClick={() => setMinimized((m) => !m)}>
          <Minus className="size-4" />
        </Button>
        <Button variant="ghost" size="icon" className="glass-icon glass-icon-sm" aria-label="Close workspace" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>

      {!minimized && <div className="workspace-chat-popup"><Chats /></div>}
    </div>
  );
}
