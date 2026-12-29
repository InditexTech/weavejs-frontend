// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";

let leftRoomId: string | null = null;

/** Remembers the room being left, for the list to point at it. */
export const markRoomLeft = (roomId: string | null | undefined) => {
  leftRoomId = roomId ?? null;
};

/** Whether this is the room just left; true for a moment only. */
export const useJustLeft = (roomId: string) => {
  const [justLeft, setJustLeft] = React.useState(() => leftRoomId === roomId);

  React.useEffect(() => {
    if (!justLeft) return;
    const timer = setTimeout(() => {
      leftRoomId = null;
      setJustLeft(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, [justLeft]);

  return justLeft;
};
