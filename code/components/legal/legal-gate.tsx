// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useLocation } from "@tanstack/react-router";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { isOpenWhileLegalPending } from "@/lib/legal-pages";
import { useLegalStatus } from "@/store/legal-status";
import { LegalReacceptance } from "./legal-reacceptance";
import { useLegalStatusCheck } from "./use-legal-status-check";

/**
 * Shows the review of the new legal documents instead of the page, for a
 * signed-in person who has to accept them. The pages that are read without a
 * session stay as they are. It does not hold the page back while it checks:
 * most people have nothing pending.
 */
export function LegalGate({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  useLegalStatusCheck();
  const { session } = useGetSession();
  const { pathname } = useLocation();
  const pending = useLegalStatus((s) => s.pending);

  if (!session?.user || pending.length === 0) return <>{children}</>;
  if (isOpenWhileLegalPending(pathname)) return <>{children}</>;

  return (
    <ShowcaseShell>
      <LegalReacceptance />
    </ShowcaseShell>
  );
}
