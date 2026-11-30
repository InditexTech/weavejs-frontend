// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { X } from "lucide-react";
import { DialogDescription } from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
    <Dialog open={open} onOpenChange={(next) => !next && cancel()}>
      <DialogContent className="w-full rounded-none top-5 min-w-3/12 max-w-3/12 translate-y-0">
        <DialogHeader>
          <div className="w-full flex gap-5 justify-between items-center">
            <DialogTitle className="font-inter text-2xl font-normal uppercase">
              Sign out
            </DialogTitle>
            <DialogClose
              aria-label="Close"
              className="cursor-pointer bg-transparent hover:bg-accent p-[2px]"
            >
              <X size={16} strokeWidth={1} />
            </DialogClose>
          </div>
        </DialogHeader>
        <DialogDescription>Do you really want to sign out?</DialogDescription>
        <div className="w-full min-h-[0.5px] h-[0.5px] bg-[#c9c9c9] my-2"></div>
        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            className="cursor-pointer font-inter rounded-none"
            onClick={cancel}
          >
            CANCEL
          </Button>
          <Button
            type="button"
            autoFocus
            className="cursor-pointer font-inter rounded-none"
            onClick={() => void confirm(goHome)}
          >
            SIGN OUT
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
