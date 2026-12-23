// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { authClient } from "@/lib/auth.client";
import { getDeletionPreview } from "@/api/account/get-deletion-preview";
import {
  DELETE_FAILED,
  PREVIEW_FAILED,
  useDeleteAccount,
} from "@/store/delete-account";
import { DeleteAccountDialog, sameEmail } from "./delete-account-dialog";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/lib/auth.client", () => ({
  authClient: {
    deleteUser: vi.fn(),
    listAccounts: vi.fn(),
    signIn: { social: vi.fn() },
  },
}));
vi.mock("@/api/account/get-deletion-preview", () => ({
  getDeletionPreview: vi.fn(),
}));
vi.mock("@/components/room-components/hooks/use-get-session", () => ({
  useGetSession: () => ({
    session: { user: { email: "Jane@Example.com" } },
    isPending: false,
  }),
}));

const onDeleted = vi.fn();

const two = {
  count: 2,
  rooms: [
    { roomId: "r1", name: "Playground" },
    { roomId: "r2", name: "Board" },
  ],
};

const ask = async (preview = two) => {
  vi.mocked(getDeletionPreview).mockResolvedValue(preview);
  render(<DeleteAccountDialog onDeleted={onDeleted} />);
  act(() => useDeleteAccount.getState().ask());
  await vi.waitFor(() =>
    expect(useDeleteAccount.getState().previewStatus).toBe("ready"),
  );
};

const confirmButton = () =>
  screen.getByRole("button", { name: /DELETE PERMANENTLY|DELETING/ });
const emailField = () => screen.getByLabelText(/To confirm, type your email/);
const type = (value: string) =>
  fireEvent.change(emailField(), { target: { value } });

describe("DeleteAccountDialog", () => {
  beforeEach(() => {
    onDeleted.mockReset();
    vi.mocked(authClient.deleteUser).mockReset();
    vi.mocked(getDeletionPreview).mockReset();
    useDeleteAccount.setState({
      open: false,
      previewStatus: "idle",
      preview: null,
      pending: false,
      error: null,
    });
  });

  afterEach(() => cleanup());

  it("is closed until asked", () => {
    render(<DeleteAccountDialog onDeleted={onDeleted} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("says it is permanent and lists what goes, with the rooms and who loses access", async () => {
    await ask();
    expect(
      screen.getByRole("dialog", { name: "Delete account & data" }),
    ).toBeTruthy();
    expect(screen.getByText(/permanent/)).toBeTruthy();
    expect(screen.getByText(/2 rooms you own/)).toBeTruthy();
    expect(screen.getByText("Playground")).toBeTruthy();
    expect(screen.getByText("Board")).toBeTruthy();
    expect(screen.getByText(/Your profile data/)).toBeTruthy();
    expect(screen.getByText(/Your session and access/)).toBeTruthy();
    expect(
      screen.getByText(
        /Other users collaborating in your rooms will lose access/,
      ),
    ).toBeTruthy();
  });

  it("uses the singular for one room", async () => {
    await ask({ count: 1, rooms: [{ roomId: "r1", name: "Playground" }] });
    expect(screen.getByText(/1 room you own/)).toBeTruthy();
  });

  it("names only some rooms when there are many and counts the rest", async () => {
    const rooms = Array.from({ length: 8 }, (_, i) => ({
      roomId: `r${i}`,
      name: `Room ${i}`,
    }));
    await ask({ count: 8, rooms });
    expect(screen.getByText(/8 rooms you own/)).toBeTruthy();
    expect(screen.getByText("Room 4")).toBeTruthy();
    expect(screen.queryByText("Room 5")).toBeNull();
    expect(screen.getByText(/and 3 more/)).toBeTruthy();
  });

  it("does not list rooms nor warn the collaborators when it owns none", async () => {
    await ask({ count: 0, rooms: [] });
    expect(screen.queryByText(/you own/)).toBeNull();
    expect(screen.queryByText(/Other users collaborating/)).toBeNull();
    expect(screen.getByText(/Your profile data/)).toBeTruthy();
  });

  it("says what stays and never claims an immediate, total erasure", async () => {
    await ask();
    expect(
      screen.getByText(
        /Content you added to rooms owned by other people stays/,
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(/kept? for legal purposes|keep for legal purposes/),
    ).toBeTruthy();
    expect(
      screen.getByText(/Backups and logs are not erased immediately/),
    ).toBeTruthy();
    expect(document.body.textContent).not.toMatch(
      /instantly|immediately and completely/i,
    );
  });

  it("says that the provider may ask to sign in again", async () => {
    await ask();
    expect(
      screen.getByText(/asked to sign in again with your provider/),
    ).toBeTruthy();
  });

  it("waits while the rooms load, and cannot be confirmed", () => {
    vi.mocked(getDeletionPreview).mockReturnValue(new Promise(() => {}));
    render(<DeleteAccountDialog onDeleted={onDeleted} />);
    act(() => useDeleteAccount.getState().ask());
    expect(screen.getByRole("status").textContent).toMatch(
      /Checking which rooms/,
    );
    expect((confirmButton() as HTMLButtonElement).disabled).toBe(true);
  });

  it("says so, and cannot be confirmed, when the rooms cannot be read", async () => {
    vi.mocked(getDeletionPreview).mockRejectedValue(new Error("down"));
    render(<DeleteAccountDialog onDeleted={onDeleted} />);
    act(() => useDeleteAccount.getState().ask());
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe(PREVIEW_FAILED);
    expect((confirmButton() as HTMLButtonElement).disabled).toBe(true);
  });

  it("starts on the safe choice", async () => {
    await ask();
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "CANCEL" }),
      ),
    );
  });

  it("cannot be confirmed until the email is typed, whatever its case and spaces", async () => {
    await ask();
    const button = () => confirmButton() as HTMLButtonElement;
    expect(button().disabled).toBe(true);
    type("someone@else.com");
    expect(button().disabled).toBe(true);
    type("jane@example");
    expect(button().disabled).toBe(true);
    type("  jane@example.com ");
    expect(button().disabled).toBe(false);
    type("JANE@EXAMPLE.COM");
    expect(button().disabled).toBe(false);
  });

  it("gives the focus back to what opened it when it closes", async () => {
    const trigger = document.createElement("button");
    document.body.append(trigger);
    vi.mocked(getDeletionPreview).mockResolvedValue(two);
    render(<DeleteAccountDialog onDeleted={onDeleted} />);
    act(() => useDeleteAccount.getState().ask(trigger));
    await vi.waitFor(() =>
      expect(useDeleteAccount.getState().previewStatus).toBe("ready"),
    );

    fireEvent.click(screen.getByRole("button", { name: "CANCEL" }));
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger));
    trigger.remove();
  });

  it("deletes when confirmed with the email, and goes home", async () => {
    vi.mocked(authClient.deleteUser).mockResolvedValue({
      data: { success: true },
      error: null,
    } as never);
    await ask();
    type("jane@example.com");
    fireEvent.click(confirmButton());
    await vi.waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
    expect(authClient.deleteUser).toHaveBeenCalledTimes(1);
  });

  it("discards what was typed on cancel", async () => {
    await ask();
    type("jane@example.com");
    fireEvent.click(screen.getByRole("button", { name: "CANCEL" }));
    expect(useDeleteAccount.getState().open).toBe(false);
    expect(authClient.deleteUser).not.toHaveBeenCalled();

    act(() => useDeleteAccount.getState().ask());
    await vi.waitFor(() =>
      expect(useDeleteAccount.getState().previewStatus).toBe("ready"),
    );
    expect((emailField() as HTMLInputElement).value).toBe("");
  });

  it("shows the pending state and takes no second request", async () => {
    vi.mocked(authClient.deleteUser).mockReturnValue(
      new Promise(() => {}) as never,
    );
    await ask();
    type("jane@example.com");
    fireEvent.click(confirmButton());
    await vi.waitFor(() =>
      expect(screen.getByRole("button", { name: "DELETING…" })).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole("button", { name: "DELETING…" }));
    expect(authClient.deleteUser).toHaveBeenCalledTimes(1);
    expect(
      (screen.getByRole("button", { name: "CANCEL" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it("announces a failure, stays open and can try again", async () => {
    vi.mocked(authClient.deleteUser).mockResolvedValue({
      data: null,
      error: { code: "INTERNAL_SERVER_ERROR" },
    } as never);
    await ask();
    type("jane@example.com");
    fireEvent.click(confirmButton());

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe(DELETE_FAILED);
    expect(onDeleted).not.toHaveBeenCalled();
    expect((confirmButton() as HTMLButtonElement).disabled).toBe(false);
  });

  it("labels the field and gives the dialog a name and a description", async () => {
    await ask();
    const dialog = screen.getByRole("dialog", {
      name: "Delete account & data",
    });
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
    expect(emailField().tagName).toBe("INPUT");
  });

  it("only says that the deletion is being finished when it comes back from the provider", async () => {
    vi.mocked(authClient.deleteUser).mockReturnValue(
      new Promise(() => {}) as never,
    );
    render(<DeleteAccountDialog onDeleted={onDeleted} />);
    act(() => {
      void useDeleteAccount.getState().resume(onDeleted);
    });
    expect(
      await screen.findByText(/Finishing the deletion of your account/),
    ).toBeTruthy();
    expect(screen.queryByLabelText(/To confirm, type your email/)).toBeNull();
  });
});

describe("sameEmail", () => {
  it("ignores case and surrounding spaces only", () => {
    expect(sameEmail(" A@b.com ", "a@B.com")).toBe(true);
    expect(sameEmail("a@b.co", "a@b.com")).toBe(false);
    expect(sameEmail("a @b.com", "a@b.com")).toBe(false);
  });
});
