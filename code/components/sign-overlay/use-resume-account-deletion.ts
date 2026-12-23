// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import {
  RESUME_HASH,
  RESUME_KEY,
  RESUME_MAX_AGE_MS,
  useDeleteAccount,
} from "@/store/delete-account";

/**
 * Back from the provider that asked the user to sign in again, the deletion
 * the user confirmed goes on. Only the page that the provider sends back to
 * does it: a mark in the address and a recent mark in this tab, both of which
 * are removed here, so that coming back some other way deletes nothing. A user
 * who leaves the provider without signing in is told that nothing was deleted.
 */
export function useResumeAccountDeletion(goHome: () => Promise<void> | void) {
  const { session, isPending } = useGetSession();
  const resume = useDeleteAccount((s) => s.resume);
  const abandon = useDeleteAccount((s) => s.abandon);
  const done = React.useRef(false);

  // Back button: the page comes back as it was left, still waiting for the provider.
  React.useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted && sessionStorage.getItem(RESUME_KEY)) abandon();
    };
    globalThis.addEventListener("pageshow", onPageShow);
    return () => globalThis.removeEventListener("pageshow", onPageShow);
  }, [abandon]);

  React.useEffect(() => {
    if (done.current || isPending || !session) return;
    done.current = true;
    if (globalThis.location.hash !== RESUME_HASH) {
      // Left for the provider earlier and came back without finishing.
      if (sessionStorage.getItem(RESUME_KEY)) abandon();
      return;
    }

    const marked = Number(sessionStorage.getItem(RESUME_KEY));
    sessionStorage.removeItem(RESUME_KEY);
    const { pathname, search } = globalThis.location;
    globalThis.history.replaceState(null, "", `${pathname}${search}`);

    if (!marked || Date.now() - marked > RESUME_MAX_AGE_MS) return;
    void resume(goHome);
  }, [isPending, session, resume, abandon, goHome]);
}
