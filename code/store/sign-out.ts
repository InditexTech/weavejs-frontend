// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";
import { toast } from "sonner";
import { authClient } from "@/lib/auth.client";

/** The question fades out in this time (see ui/dialog.tsx); nothing else starts before. */
export const SIGN_OUT_DIALOG_CLOSE_MS = 250;

/** The home is already there, behind the loader, for this long before the loader goes. */
export const SIGN_OUT_SETTLE_MS = 400;

/** The loader plays its way out in this time, over the home. */
export const SIGN_OUT_LOADER_FADE_MS = 800;

/** The loader stays at least this long, so it can be read, however fast the sign out is. */
export const SIGN_OUT_MIN_MS = 1500;

type SignOutState = {
  confirmOpen: boolean;
  signingOut: boolean;
  /** From the first click to being at the home; pages that need a session wait. */
  ending: boolean;
  /** Work of the page to do before the session ends (e.g. leave the room). */
  prepare: (() => Promise<void>) | null;
  /** Ask the user to confirm. */
  ask: (prepare?: () => Promise<void>) => void;
  cancel: () => void;
  /** Sign out, show the loader for a while, then take the user to the home. */
  confirm: (goHome: () => Promise<void> | void) => Promise<void>;
};

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export const useSignOut = create<SignOutState>((set, get) => ({
  confirmOpen: false,
  signingOut: false,
  ending: false,
  prepare: null,
  ask: (prepare) => set({ confirmOpen: true, prepare: prepare ?? null }),
  cancel: () => set({ confirmOpen: false, prepare: null }),
  confirm: async (goHome) => {
    if (get().signingOut) return;
    const { prepare } = get();
    // Close the question first and let it go, so that nothing changes behind it.
    set({ confirmOpen: false, ending: true });
    await wait(SIGN_OUT_DIALOG_CLOSE_MS);
    set({ signingOut: true });
    try {
      // 1. the loader shows, for long enough to be read, 2. the session ends
      // and the user is taken to the home, both behind the loader, 3. the home
      // settles, 4. only then the loader goes, so that nothing moves under it.
      await prepare?.();
      await wait(SIGN_OUT_MIN_MS);
      await authClient.signOut();
      await goHome();
      await wait(SIGN_OUT_SETTLE_MS);
      set({ signingOut: false, prepare: null });
      await wait(SIGN_OUT_LOADER_FADE_MS);
      set({ ending: false });
    } catch {
      toast.error("Could not sign you out. Try again.");
      set({ signingOut: false, ending: false, prepare: null });
    }
  },
}));
