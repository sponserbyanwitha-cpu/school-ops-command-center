import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeaderActions } from "./HeaderActions";
const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => navigate,
  Link: ({ children, to, ...props }: any) => <a href={to} {...props}>{children}</a>,
}));
vi.mock("@/components/ProfileDialog", () => ({ ProfileDialog: () => null }));
afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });
describe("Workspace header interaction", () => {
  it("opens the popup on one click without navigating", () => {
    vi.useFakeTimers();
    const toggle = vi.fn();
    render(<HeaderActions items={[]} onWorkspaceToggle={toggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Workspace" }), { detail: 1 });
    act(() => vi.advanceTimersByTime(300));
    expect(toggle).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });
  it("opens the full workspace on double-click instead of toggling the popup", () => {
    vi.useFakeTimers();
    const toggle = vi.fn();
    render(<HeaderActions items={[]} onWorkspaceToggle={toggle} />);
    const button = screen.getByRole("button", { name: "Workspace" });
    fireEvent.click(button, { detail: 1 });
    fireEvent.click(button, { detail: 2 });
    fireEvent.doubleClick(button);
    act(() => vi.advanceTimersByTime(500));
    expect(navigate).toHaveBeenCalledWith({ to: "/workspace" });
    expect(toggle).not.toHaveBeenCalled();
  });
});
