// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useEffect } from "react";
import { GateBoard } from "@/components/site-gate/gate-board";

/** What the visitor sees while the site is down: the same board as coming soon, with the status in the corner. */
export function DownPage() {
  // Child routes rendered underneath set their own <title>; override it.
  useEffect(() => {
    document.title = "Down | Weave.js";
  }, []);

  return (
    <GateBoard
      tag="down"
      corner="offline"
      title={
        <>
          We are down
          <br />
          <span className="font-normal">for a moment.</span>
        </>
      }
    >
      The showcase is temporarily unavailable while we fix something. It will be
      back shortly.
    </GateBoard>
  );
}
