// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { LogOut } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useNavigate } from "@tanstack/react-router";
import { queryClient } from "@/src/providers";
import { useSignOut } from "@/store/sign-out";

/** "Do you really want to sign out?" */
export function SignOutConfirm() {
  const open = useSignOut((s) => s.confirmOpen);
  const cancel = useSignOut((s) => s.cancel);
  const confirm = useSignOut((s) => s.confirm);
  const navigate = useNavigate();

  // The page changes in place, so the sidebar stays where it is.
  const goHome = async () => {
    queryClient.clear();
    await navigate({ to: "/" });
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => !next && cancel()}
      tone="neutral"
      icon={LogOut}
      title="Sign out"
      description="Do you really want to sign out?"
      confirmLabel="SIGN OUT"
      onConfirm={() => void confirm(goHome)}
    />
  );
}
