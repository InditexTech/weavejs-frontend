// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { authClient } from "@/lib/auth.client";
import { getDeletionPreview } from "@/api/account/get-deletion-preview";
import { useSignOut } from "@/store/sign-out";
import {
  ABANDONED_MESSAGE,
  DELETED_MESSAGE,
  DELETE_FAILED,
  DELETE_ACCOUNT_INTENT,
  REAUTH_FAILED,
  RESUME_HASH,
  RESUME_KEY,
  SESSION_EXPIRED,
  useDeleteAccount,
} from "./delete-account";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), message: vi.fn() },
}));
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

const preview = {
  count: 1,
  rooms: [{ roomId: "r1", name: "Playground" }],
};

const reset = () =>
  useDeleteAccount.setState({
    open: false,
    previewStatus: "idle",
    preview: null,
    pending: false,
    error: null,
  });

/** The dialog is open and the rooms are known. */
const openReady = async () => {
  useDeleteAccount.getState().ask();
  await vi.waitFor(() =>
    expect(useDeleteAccount.getState().previewStatus).toBe("ready"),
  );
};

describe("useDeleteAccount", () => {
  const goHome = vi.fn();

  beforeEach(() => {
    reset();
    useSignOut.setState({ ending: false });
    goHome.mockReset();
    vi.mocked(toast.success).mockReset();
    vi.mocked(toast.message).mockReset();
    vi.mocked(authClient.deleteUser).mockReset();
    vi.mocked(authClient.listAccounts).mockReset();
    vi.mocked(authClient.signIn.social).mockReset();
    vi.mocked(getDeletionPreview).mockReset().mockResolvedValue(preview);
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  describe("asking", () => {
    it("opens and looks for the rooms that would go", async () => {
      useDeleteAccount.getState().ask();
      expect(useDeleteAccount.getState()).toMatchObject({
        open: true,
        previewStatus: "loading",
      });
      await vi.waitFor(() =>
        expect(useDeleteAccount.getState().previewStatus).toBe("ready"),
      );
      expect(useDeleteAccount.getState().preview).toEqual(preview);
      expect(authClient.deleteUser).not.toHaveBeenCalled();
    });

    it("keeps confirming blocked when the rooms cannot be read", async () => {
      vi.mocked(getDeletionPreview).mockRejectedValue(new Error("down"));
      useDeleteAccount.getState().ask();
      await vi.waitFor(() =>
        expect(useDeleteAccount.getState().previewStatus).toBe("error"),
      );
      await useDeleteAccount.getState().confirm(goHome);
      expect(authClient.deleteUser).not.toHaveBeenCalled();
    });

    it("does not confirm while the rooms are loading", async () => {
      vi.mocked(getDeletionPreview).mockReturnValue(new Promise(() => {}));
      useDeleteAccount.getState().ask();
      await useDeleteAccount.getState().confirm(goHome);
      expect(authClient.deleteUser).not.toHaveBeenCalled();
    });

    it("ignores a late answer once the question is closed", async () => {
      let resolve!: (value: typeof preview) => void;
      vi.mocked(getDeletionPreview).mockReturnValue(
        new Promise((r) => (resolve = r)),
      );
      useDeleteAccount.getState().ask();
      useDeleteAccount.getState().cancel();
      resolve(preview);
      await Promise.resolve();
      expect(useDeleteAccount.getState()).toMatchObject({
        open: false,
        previewStatus: "idle",
        preview: null,
      });
    });

    it("deletes nothing on cancel", async () => {
      await openReady();
      useDeleteAccount.getState().cancel();
      expect(useDeleteAccount.getState().open).toBe(false);
      expect(authClient.deleteUser).not.toHaveBeenCalled();
    });
  });

  describe("confirming", () => {
    it("deletes, goes home and says so, behind a session that ends by itself", async () => {
      vi.mocked(authClient.deleteUser).mockResolvedValue({
        data: { success: true },
        error: null,
      } as never);
      let endingDuringGoHome = false;
      goHome.mockImplementation(() => {
        endingDuringGoHome = useSignOut.getState().ending;
      });
      await openReady();

      await useDeleteAccount.getState().confirm(goHome);

      expect(authClient.deleteUser).toHaveBeenCalledTimes(1);
      expect(goHome).toHaveBeenCalledTimes(1);
      expect(endingDuringGoHome).toBe(true);
      expect(useSignOut.getState().ending).toBe(false);
      expect(toast.success).toHaveBeenCalledWith(DELETED_MESSAGE);
      expect(useDeleteAccount.getState()).toMatchObject({
        open: false,
        pending: false,
        error: null,
      });
    });

    it("sends one request when confirmed twice", async () => {
      let finish!: (value: unknown) => void;
      vi.mocked(authClient.deleteUser).mockReturnValue(
        new Promise((r) => (finish = r)) as never,
      );
      await openReady();

      const first = useDeleteAccount.getState().confirm(goHome);
      await useDeleteAccount.getState().confirm(goHome);
      expect(authClient.deleteUser).toHaveBeenCalledTimes(1);
      expect(useDeleteAccount.getState().pending).toBe(true);

      finish({ data: { success: true }, error: null });
      await first;
    });

    it("keeps the dialog and the session when the backend refuses", async () => {
      vi.mocked(authClient.deleteUser).mockResolvedValue({
        data: null,
        error: { code: "INTERNAL_SERVER_ERROR" },
      } as never);
      await openReady();

      await useDeleteAccount.getState().confirm(goHome);

      expect(goHome).not.toHaveBeenCalled();
      expect(useDeleteAccount.getState()).toMatchObject({
        open: true,
        pending: false,
        error: DELETE_FAILED,
      });
    });

    it("keeps the dialog when the request itself fails", async () => {
      vi.mocked(authClient.deleteUser).mockRejectedValue(new Error("offline"));
      await openReady();

      await useDeleteAccount.getState().confirm(goHome);

      expect(goHome).not.toHaveBeenCalled();
      expect(useDeleteAccount.getState().error).toBe(DELETE_FAILED);
    });

    it("cannot be cancelled while it is deleting", async () => {
      vi.mocked(authClient.deleteUser).mockReturnValue(
        new Promise(() => {}) as never,
      );
      await openReady();
      void useDeleteAccount.getState().confirm(goHome);
      useDeleteAccount.getState().cancel();
      expect(useDeleteAccount.getState().open).toBe(true);
    });
  });

  describe("a session that is too old", () => {
    const expired = {
      data: null,
      error: { code: SESSION_EXPIRED },
    } as never;

    it("sends the user to the provider, without the documents, and back to this page", async () => {
      vi.mocked(authClient.deleteUser).mockResolvedValue(expired);
      vi.mocked(authClient.listAccounts).mockResolvedValue({
        data: [{ providerId: "credential" }, { providerId: "github" }],
      } as never);
      vi.mocked(authClient.signIn.social).mockResolvedValue({
        data: { url: "https://provider" },
        error: null,
      } as never);
      await openReady();

      await useDeleteAccount.getState().confirm(goHome);

      const { pathname, search } = globalThis.location;
      expect(authClient.signIn.social).toHaveBeenCalledWith({
        provider: "github",
        callbackURL: `${pathname}${search}${RESUME_HASH}`,
        additionalData: { intent: DELETE_ACCOUNT_INTENT },
      });
      expect(
        (
          vi.mocked(authClient.signIn.social).mock.calls[0][0] as {
            additionalData: object;
          }
        ).additionalData,
      ).not.toHaveProperty("accepted");
      expect(sessionStorage.getItem(RESUME_KEY)).not.toBeNull();
      expect(goHome).not.toHaveBeenCalled();
      expect(useDeleteAccount.getState().pending).toBe(true);
    });

    it("says the account was not deleted when the sign-in cannot start", async () => {
      vi.mocked(authClient.deleteUser).mockResolvedValue(expired);
      vi.mocked(authClient.listAccounts).mockResolvedValue({
        data: [{ providerId: "google" }],
      } as never);
      vi.mocked(authClient.signIn.social).mockResolvedValue({
        data: null,
        error: { code: "BAD_REQUEST" },
      } as never);
      await openReady();

      await useDeleteAccount.getState().confirm(goHome);

      expect(sessionStorage.getItem(RESUME_KEY)).toBeNull();
      expect(useDeleteAccount.getState()).toMatchObject({
        open: true,
        pending: false,
        error: REAUTH_FAILED,
      });
    });

    it("says the account was not deleted when no provider is linked", async () => {
      vi.mocked(authClient.deleteUser).mockResolvedValue(expired);
      vi.mocked(authClient.listAccounts).mockResolvedValue({
        data: [],
      } as never);
      await openReady();

      await useDeleteAccount.getState().confirm(goHome);

      expect(authClient.signIn.social).not.toHaveBeenCalled();
      expect(useDeleteAccount.getState().error).toBe(REAUTH_FAILED);
    });
  });

  describe("resuming after the provider", () => {
    it("deletes what was confirmed and goes home", async () => {
      vi.mocked(authClient.deleteUser).mockResolvedValue({
        data: { success: true },
        error: null,
      } as never);

      await useDeleteAccount.getState().resume(goHome);

      expect(authClient.deleteUser).toHaveBeenCalledTimes(1);
      expect(goHome).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith(DELETED_MESSAGE);
      expect(useDeleteAccount.getState().open).toBe(false);
    });

    it("keeps the dialog open with the error when it fails", async () => {
      vi.mocked(authClient.deleteUser).mockResolvedValue({
        data: null,
        error: { code: SESSION_EXPIRED },
      } as never);

      await useDeleteAccount.getState().resume(goHome);

      expect(goHome).not.toHaveBeenCalled();
      expect(useDeleteAccount.getState()).toMatchObject({
        open: true,
        pending: false,
        error: DELETE_FAILED,
      });
    });
  });

  describe("coming back without finishing the sign-in", () => {
    it("lets the open dialog say that nothing was deleted", async () => {
      sessionStorage.setItem(RESUME_KEY, String(Date.now()));
      useDeleteAccount.setState({ open: true, pending: true });

      useDeleteAccount.getState().abandon();

      expect(useDeleteAccount.getState()).toMatchObject({
        open: true,
        pending: false,
        error: ABANDONED_MESSAGE,
      });
      expect(sessionStorage.getItem(RESUME_KEY)).toBeNull();
      expect(authClient.deleteUser).not.toHaveBeenCalled();
    });

    it("tells the user with a message when the dialog is gone", () => {
      sessionStorage.setItem(RESUME_KEY, String(Date.now()));

      useDeleteAccount.getState().abandon();

      expect(toast.message).toHaveBeenCalledWith(ABANDONED_MESSAGE);
      expect(sessionStorage.getItem(RESUME_KEY)).toBeNull();
      expect(authClient.deleteUser).not.toHaveBeenCalled();
    });
  });
});
