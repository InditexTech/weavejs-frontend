// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";
import { SIGN_OUT_LOADER_FADE_MS, useSignOut } from "@/store/sign-out";
import { SignOutConfirm } from "./sign-out-confirm";
import { SignLoader } from "./sign-loader";

/** The loader of signing in and of signing out, and the question before the latter. */
export const SignOverlay = () => {
  const signingIn = useCollaborationRoom((state) => state.signingIn);
  const signingOut = useSignOut((state) => state.signingOut);
  const visible = signingIn || signingOut;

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

  const [label, setLabel] = React.useState("Logging in");
  React.useEffect(() => {
    if (signingOut) setLabel("Signing out");
    else if (signingIn) setLabel("LOGGING IN");
  }, [signingIn, signingOut]);

  return (
    <>
      <SignOutConfirm />
      {mounted && <SignLoader label={label} leaving={!visible} />}
    </>
  );
};
