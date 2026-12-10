// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useEffect } from "react";
import { GateBoard } from "@/components/site-gate/gate-board";

export function ComingSoonPage() {
  // Child routes rendered underneath set their own <title>; override it.
  useEffect(() => {
    document.title = "Coming soon | Weave.js";
  }, []);

  return (
    <GateBoard
      tag="coming-soon"
      corner="Apache-2.0"
      title={
        <>
          Draw, design and
          <br />
          <span className="font-normal">build together.</span>
        </>
      }
    >
      We are getting things ready. This site is temporarily unavailable and will
      be back shortly.
    </GateBoard>
  );
}
