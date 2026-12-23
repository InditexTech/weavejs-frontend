// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { useLegalStatus } from "@/store/legal-status";

/**
 * Asks which legal documents are pending once there is a session, and again
 * when the page regains focus. Nobody signed out is asked.
 */
export function useLegalStatusCheck() {
  const { session } = useGetSession();
  const userId = session?.user?.id;
  const refresh = useLegalStatus((s) => s.refresh);
  const reset = useLegalStatus((s) => s.reset);

  React.useEffect(() => {
    if (!userId) {
      reset();
      return;
    }
    void refresh();
    const onFocus = () => void refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId, refresh, reset]);
}
