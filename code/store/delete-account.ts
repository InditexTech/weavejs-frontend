// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";
import { toast } from "sonner";
import { authClient } from "@/lib/auth.client";
import {
  getDeletionPreview,
  type DeletionPreview,
} from "@/api/account/get-deletion-preview";
import { useSignOut } from "@/store/sign-out";

/** The code with which the backend says the session is too old to delete. */
export const SESSION_EXPIRED = "SESSION_EXPIRED";

/** The sign-in of the backend that does not ask to accept the documents again. */
export const DELETE_ACCOUNT_INTENT = "delete-account";

/** Marks, in the page that comes back from the provider, that the deletion goes on. */
export const RESUME_HASH = "#resume-account-deletion";
export const RESUME_KEY = "weave:account-deletion:resume";

/** As long as the session that the sign-in creates stays recent for the backend. */
export const RESUME_MAX_AGE_MS = 5 * 60 * 1000;

export const PREVIEW_FAILED =
  "We couldn't check which rooms you own. Close this and try again.";
export const DELETE_FAILED =
  "We couldn't delete your account. Your account was not deleted. Try again.";
export const REAUTH_FAILED =
  "We couldn't start the sign-in with your provider. Your account was not deleted. Try again.";
export const ABANDONED_MESSAGE =
  "The sign-in with your provider was not completed. Your account was not deleted.";
export const DELETED_MESSAGE = "Your account was deleted";

const PROVIDERS = ["google", "github"] as const;
type Provider = (typeof PROVIDERS)[number];

type PreviewStatus = "idle" | "loading" | "ready" | "error";

type DeleteAccountState = {
  open: boolean;
  previewStatus: PreviewStatus;
  preview: DeletionPreview | null;
  pending: boolean;
  error: string | null;
  /** Gets the focus back when the question closes; what opened it is gone by then. */
  returnFocusTo: HTMLElement | null;
  /** Open the question and look for the rooms that would go. */
  ask: (returnFocusTo?: HTMLElement | null) => void;
  cancel: () => void;
  /** Delete; if the session is too old, go through the provider first. */
  confirm: (goHome: () => Promise<void> | void) => Promise<void>;
  /** Back from the provider: finish what was confirmed before leaving. */
  resume: (goHome: () => Promise<void> | void) => Promise<void>;
  /** The user came back without finishing the sign-in: nothing was deleted. */
  abandon: () => void;
};

const initial = {
  open: false,
  previewStatus: "idle" as PreviewStatus,
  preview: null,
  pending: false,
  error: null,
};

// A question that was closed must not be answered by a late preview.
let askId = 0;

const errorCode = (error: unknown) => (error as { code?: string } | null)?.code;

const linkedProvider = async (): Promise<Provider | null> => {
  const result = await authClient.listAccounts();
  const accounts = (result?.data ?? []) as { providerId?: string }[];
  const found = accounts.find((account) =>
    PROVIDERS.includes(account.providerId as Provider),
  );
  return (found?.providerId as Provider | undefined) ?? null;
};

/** Sends the user to the provider and back to this page, where the deletion goes on. */
const reauthenticate = async () => {
  const provider = await linkedProvider();
  if (!provider) throw new Error("No provider linked");
  const { pathname, search } = globalThis.location;
  sessionStorage.setItem(RESUME_KEY, String(Date.now()));
  try {
    const result = await authClient.signIn.social({
      provider,
      callbackURL: `${pathname}${search}${RESUME_HASH}`,
      additionalData: { intent: DELETE_ACCOUNT_INTENT },
    });
    if (result?.error) throw new Error("Sign-in refused");
  } catch (error) {
    sessionStorage.removeItem(RESUME_KEY);
    throw error;
  }
};

const finish = async (goHome: () => Promise<void> | void) => {
  // The session ends by itself: pages that need one must not send to the sign-in.
  useSignOut.setState({ ending: true });
  useDeleteAccount.setState({ ...initial });
  try {
    await goHome();
    toast.success(DELETED_MESSAGE);
  } finally {
    useSignOut.setState({ ending: false });
  }
};

export const useDeleteAccount = create<DeleteAccountState>((set, get) => ({
  ...initial,
  returnFocusTo: null,
  ask: (returnFocusTo = null) => {
    const id = ++askId;
    set({ ...initial, returnFocusTo, open: true, previewStatus: "loading" });
    getDeletionPreview().then(
      (preview) => {
        if (id === askId) set({ preview, previewStatus: "ready" });
      },
      () => {
        if (id === askId) set({ previewStatus: "error" });
      },
    );
  },
  cancel: () => {
    if (get().pending) return;
    askId++;
    set({ ...initial });
  },
  confirm: async (goHome) => {
    const { pending, previewStatus } = get();
    if (pending || previewStatus !== "ready") return;
    set({ pending: true, error: null });
    try {
      const result = await authClient.deleteUser();
      const error = result?.error;
      if (error) {
        if (errorCode(error) !== SESSION_EXPIRED) throw new Error("Refused");
        try {
          // The page leaves for the provider; the dialog stays as it is until it does.
          await reauthenticate();
        } catch {
          set({ pending: false, error: REAUTH_FAILED });
        }
        return;
      }
      await finish(goHome);
    } catch {
      set({ pending: false, error: DELETE_FAILED });
    }
  },
  resume: async (goHome) => {
    if (get().pending) return;
    set({ open: true, pending: true, error: null, previewStatus: "ready" });
    try {
      const result = await authClient.deleteUser();
      if (result?.error) throw new Error("Refused");
      await finish(goHome);
    } catch {
      set({ pending: false, error: DELETE_FAILED });
    }
  },
  abandon: () => {
    sessionStorage.removeItem(RESUME_KEY);
    if (get().pending) {
      set({ pending: false, error: ABANDONED_MESSAGE });
      return;
    }
    toast.message(ABANDONED_MESSAGE);
  },
}));
