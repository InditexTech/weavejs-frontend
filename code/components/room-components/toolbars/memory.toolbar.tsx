// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Progress } from "@/components/ui/progress";
import { Divider } from "../overlay/divider";
import { MemoryStick } from "lucide-react";
import { useIsRoomReady } from "../hooks/use-is-room-ready";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";

/** `performance.memory` only exists in Chromium; elsewhere it is absent. */
export function readHeapMemory(
  perf: Performance = performance,
): { used: number; total: number } | null {
  const memory = (
    perf as Performance & {
      memory?: { usedJSHeapSize: number; totalJSHeapSize: number };
    }
  ).memory;
  if (
    !memory ||
    typeof memory.usedJSHeapSize !== "number" ||
    typeof memory.totalJSHeapSize !== "number"
  ) {
    return null;
  }
  return {
    used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
    total: Math.round(memory.totalJSHeapSize / 1024 / 1024),
  };
}

export const MemoryToolbar = () => {
  const [usedJSHeapMemory, setUsedJSHeapMemory] = React.useState<number>(0);
  const [totalJSHeapMemory, setTotalJSHeapMemory] = React.useState<number>(0);

  const isRoomSwitching = useWeave((state) => state.room.switching);
  const diagnosticsVisible = useCollaborationRoom(
    (state) => state.ui.diagnostics.visible,
  );

  React.useEffect(() => {
    // Only counted while it is shown: Extra > Diagnostics.
    if (!diagnosticsVisible) return;

    const intervalId = setInterval(() => {
      const memory = readHeapMemory();
      if (!memory) {
        return;
      }
      setUsedJSHeapMemory(memory.used);
      setTotalJSHeapMemory(memory.total);
    }, 1000);

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [diagnosticsVisible]);

  const isRoomReady = useIsRoomReady();

  if (!diagnosticsVisible || !isRoomReady || isRoomSwitching) {
    return null;
  }

  return (
    <>
      <Divider className="h-[20px]" />
      <MemoryStick strokeWidth={1} size={20} />
      <div className="flex flex-col gap-8 justify-center items-center">
        <div className="flex gap-3 justify-center items-center">
          <Progress
            className="w-[120px]"
            value={(usedJSHeapMemory / totalJSHeapMemory) * 100}
          />
          <div className="flex justify-between items-center">
            <div className="font-mono text-xs text-center whitespace-nowrap">
              {`${usedJSHeapMemory} / ${totalJSHeapMemory} MB`}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
