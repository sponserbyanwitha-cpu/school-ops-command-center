import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { HRProvider } from "@/features/hr/store";

export const Route = createFileRoute("/hr")({
  component: HRLayout,
});

function HRLayout() {
  return (
    <HRProvider>
      <Outlet />
      <Toaster richColors position="top-right" />
    </HRProvider>
  );
}
