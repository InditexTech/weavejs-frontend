// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  cleanup,
  fireEvent,
  render as baseRender,
  screen,
} from "@testing-library/react";
import type { ReactElement } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { authClient } from "@/lib/auth.client";
import { useSignOut } from "@/store/sign-out";
import { ShowcaseUserMenu } from "./showcase.user-menu";

// The sidebar gives the menu its tooltips; here the provider stands in for it.
const render = (ui: ReactElement) =>
  baseRender(ui, {
    wrapper: ({ children }) => <TooltipProvider>{children}</TooltipProvider>,
  });

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/lib/auth.client", () => ({
  authClient: { signOut: vi.fn() },
}));

const user = {
  id: "user-123",
  name: "Jane Doe",
  email: "jane@example.com",
  image: null,
};

const openMenu = () =>
  fireEvent.keyDown(screen.getByRole("button", { name: /Jane Doe/ }), {
    key: "Enter",
  });

describe("ShowcaseUserMenu", () => {
  const writeText = vi.fn();

  beforeAll(() => {
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  beforeEach(() => {
    writeText.mockReset();
    vi.mocked(toast.success).mockClear();
    vi.mocked(toast.error).mockClear();
    vi.mocked(authClient.signOut).mockReset();
    useSignOut.setState({
      confirmOpen: false,
      signingOut: false,
      prepare: null,
    });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
  });

  afterEach(() => cleanup());

  it("shows the name and email and never prints the id", () => {
    const { container } = render(
      <ShowcaseUserMenu user={user} showCopyUserId />,
    );
    expect(screen.getAllByText("Jane Doe").length).toBeGreaterThan(0);
    expect(screen.getAllByText("jane@example.com").length).toBeGreaterThan(0);
    openMenu();
    expect(container.innerHTML).not.toContain("user-123");
    expect(document.body.innerHTML).not.toContain("user-123");
  });

  it("copies the user id from the menu", async () => {
    writeText.mockResolvedValue(undefined);
    render(<ShowcaseUserMenu user={user} showCopyUserId />);
    openMenu();
    fireEvent.click(
      await screen.findByRole("menuitem", { name: /Copy user ID/ }),
    );
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledTimes(1));
    expect(writeText).toHaveBeenCalledWith("user-123");
  });

  it("shows an error toast when the clipboard write fails", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    render(<ShowcaseUserMenu user={user} showCopyUserId />);
    openMenu();
    fireEvent.click(
      await screen.findByRole("menuitem", { name: /Copy user ID/ }),
    );
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("omits Copy user ID when not enabled", async () => {
    render(<ShowcaseUserMenu user={user} />);
    openMenu();
    await screen.findByRole("menuitem", { name: /Sign out/ });
    expect(screen.queryByRole("menuitem", { name: /Copy user ID/ })).toBeNull();
  });

  it("asks before signing out", async () => {
    render(<ShowcaseUserMenu user={user} />);
    openMenu();
    fireEvent.click(await screen.findByRole("menuitem", { name: /Sign out/ }));
    expect(useSignOut.getState().confirmOpen).toBe(true);
    expect(authClient.signOut).not.toHaveBeenCalled();
  });
});
