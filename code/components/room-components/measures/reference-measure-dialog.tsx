// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { Ruler } from "lucide-react";
import { create } from "zustand";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { useCollaborationRoom } from "@/store/store";
import { useReferenceMeasure } from "./use-reference-measure";

type ReferenceMeasureDialogState = {
  measure: Konva.Group | null;
  ask: (measure: Konva.Group) => void;
  close: () => void;
};

/** The line the real length is being asked for; `null` while the dialog is closed. */
export const useReferenceMeasureDialog = create<ReferenceMeasureDialogState>(
  (set) => ({
    measure: null,
    ask: (measure) => set({ measure }),
    close: () => set({ measure: null }),
  }),
);

/**
 * Asks how long the line is in the units of the room, and makes it the reference: every
 * other line is measured against it. It starts with the length the room had.
 */
export function ReferenceMeasureDialog() {
  const measure = useReferenceMeasureDialog((state) => state.measure);
  const close = useReferenceMeasureDialog((state) => state.close);
  const units = useCollaborationRoom((state) => state.measurement.units);
  const referenceUnits = useCollaborationRoom(
    (state) => state.measurement.referenceMeasureUnits,
  );
  const { setWithLength } = useReferenceMeasure();

  const [value, setValue] = React.useState("");

  React.useEffect(() => {
    if (measure) setValue(String(referenceUnits));
  }, [measure, referenceUnits]);

  const length = Number.parseFloat(value);
  const valid = Number.isFinite(length) && length > 0;

  const confirm = () => {
    if (!measure || !valid) return;
    setWithLength(measure, length);
    close();
  };

  return (
    <ConfirmDialog
      open={!!measure}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      title="Set the real length"
      description={`How long is this line, in ${units}? Every other line will be measured against it.`}
      confirmLabel="SET REFERENCE"
      icon={Ruler}
      tone="neutral"
      onConfirm={confirm}
    >
      <div className="flex items-center gap-2 px-4 pb-4">
        <Input
          autoFocus
          type="number"
          min={0}
          step="any"
          inputMode="decimal"
          aria-label="Real length"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              confirm();
            }
          }}
          className="h-[32px] rounded-none bg-white font-inter text-sm tabular-nums"
        />
        <span className="font-inter text-sm text-[#757575]">{units}</span>
      </div>
    </ConfirmDialog>
  );
}
