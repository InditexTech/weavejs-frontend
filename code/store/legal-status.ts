// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { create } from "zustand";
import { getLegalAcceptanceStatus } from "@/api/legal/get-legal-acceptance-status";
import { postLegalAcceptance } from "@/api/legal/post-legal-acceptance";
import { LegalApiError, type LegalPending } from "@/api/legal/legal-url";

export const ACCEPTANCE_NOT_SAVED =
  "We couldn't save your acceptance. Try again.";

export const DOCUMENTS_MOVED_ON =
  "The documents changed while you were reading. Review the new versions.";

type LegalStatusState = {
  /** The documents the signed-in user has to accept now. */
  pending: LegalPending[];
  /** The first check has an answer (even a failed one), so pages can wait for it. */
  settled: boolean;
  checking: boolean;
  accepting: boolean;
  /** What went wrong with the last attempt to accept, to be shown and announced. */
  error: string | null;
  setPending: (pending: LegalPending[]) => void;
  refresh: () => Promise<void>;
  accept: () => Promise<boolean>;
  reset: () => void;
};

const INITIAL = {
  pending: [] as LegalPending[],
  settled: false,
  checking: false,
  accepting: false,
  error: null as string | null,
};

export const useLegalStatus = create<LegalStatusState>((set, get) => ({
  ...INITIAL,
  setPending: (pending) => set({ pending, settled: true }),
  refresh: async () => {
    if (get().checking) return;
    set({ checking: true });
    try {
      const status = await getLegalAcceptanceStatus();
      set({ pending: status.pending, settled: true });
    } catch {
      // A check that fails changes nothing: the page stays as it is.
      set({ settled: true });
    } finally {
      set({ checking: false });
    }
  },
  accept: async () => {
    const { pending, accepting } = get();
    if (accepting || pending.length === 0) return false;
    set({ accepting: true, error: null });
    try {
      const status = await postLegalAcceptance(pending);
      set({ pending: status.pending, accepting: false });
      return status.pending.length === 0;
    } catch (error) {
      const moved =
        error instanceof LegalApiError &&
        error.code === "LEGAL_VERSION_NOT_CURRENT";
      set({
        accepting: false,
        error: moved ? DOCUMENTS_MOVED_ON : ACCEPTANCE_NOT_SAVED,
      });
      // The documents moved on while the review was open: show the new ones.
      if (moved) await get().refresh();
      return false;
    }
  },
  reset: () => set({ ...INITIAL }),
}));
