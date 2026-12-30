// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveNodesArrangedEvent } from "@inditextech/weave-sdk";
import { describeSkipped } from "@/lib/arrange-notice";

/** Tells which of the selected elements an arrange left where they were. */
export const useArrangeNotice = () => {
  const instance = useWeave((state) => state.instance);

  React.useEffect(() => {
    if (!instance) return;

    const notify = ({ skipped, operation }: WeaveNodesArrangedEvent) => {
      const message = describeSkipped(skipped, operation);
      if (message) toast.info(message, { id: "nodes-arranged" });
    };

    instance.addEventListener("onNodesArranged", notify);
    return () => instance.removeEventListener("onNodesArranged", notify);
  }, [instance]);
};
