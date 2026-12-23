// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { safeNextPath } from "@/lib/use-cases";
import { useSignOut } from "@/store/sign-out";

/**
 * The pages of the use cases are for people who are signed in. Anyone else is
 * taken to the home, which remembers where they were going and sends them
 * there once they sign in.
 */
export function RequireSession({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { session, isPending } = useGetSession();
  const ending = useSignOut((s) => s.ending);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    // Signing out sends to the home by itself, with nothing to come back to.
    if (isPending || session || ending) return;
    // Once the route has changed this is not the page to come back to.
    if (!safeNextPath(pathname)) return;
    navigate({ to: "/", search: { next: pathname }, replace: true });
  }, [isPending, session, ending, pathname, navigate]);

  if (!session) return null;
  return <>{children}</>;
}
