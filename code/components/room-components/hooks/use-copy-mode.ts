// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useCollaborationRoom } from "@/store/store";

/** Whether an action on the image goes to a copy; Alt does the other, once. */
export const isCopying = (altKey: boolean) =>
  useCollaborationRoom.getState().copyMode !== altKey;

const useAltHeld = () => {
  const [held, setHeld] = React.useState(false);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => setHeld(e.altKey);
    const release = () => setHeld(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    window.addEventListener("blur", release);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", release);
    };
  }, []);

  return held;
};

/** What the switch shows, Alt included. */
export const useCopying = () => {
  const copyMode = useCollaborationRoom((state) => state.copyMode);
  const altHeld = useAltHeld();

  return copyMode !== altHeld;
};
