// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useNavigate } from "@tanstack/react-router";
import { queryClient } from "@/src/providers";
import { useCollaborationRoom } from "@/store/store";
import { SIGN_OUT_LOADER_FADE_MS, useSignOut } from "@/store/sign-out";
import { SignOutConfirm } from "./sign-out-confirm";
import { SignLoader } from "./sign-loader";
import { DeleteAccountDialog } from "./delete-account-dialog";
import { useResumeAccountDeletion } from "./use-resume-account-deletion";

/** The loader of signing in and of signing out, and the questions before leaving. */
export const SignOverlay = () => {
  const signingIn = useCollaborationRoom((state) => state.signingIn);
  const signingOut = useSignOut((state) => state.signingOut);
  const visible = signingIn || signingOut;

  // The page changes in place, so the sidebar stays where it is.
  const navigate = useNavigate();
  const goHome = React.useCallback(async () => {
    queryClient.clear();
    await navigate({ to: "/" });
  }, [navigate]);
  useResumeAccountDeletion(goHome);

  // Stay mounted while it fades out.
  const [mounted, setMounted] = React.useState(visible);
  React.useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }
    const timer = setTimeout(() => setMounted(false), SIGN_OUT_LOADER_FADE_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  const [label, setLabel] = React.useState("Signing in");
  React.useEffect(() => {
    if (signingOut) setLabel("Signing out");
    else if (signingIn) setLabel("Signing in");
  }, [signingIn, signingOut]);

  return (
    <>
      <SignOutConfirm />
      <DeleteAccountDialog onDeleted={goHome} />
      {mounted && <SignLoader label={label} leaving={!visible} />}
    </>
  );
};
