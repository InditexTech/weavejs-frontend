// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import merge from "lodash/merge";
import { useMutation } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import { Button } from "@/components/ui/button";
import { InputText } from "@/components/room-components/inputs/input-text";
import { useStandaloneUseCase } from "../../store/store";
import { useMeasuresInfo } from "../../hooks/use-measures-info";
import { putStandaloneInstanceImageData } from "@/api/standalone/put-standalone-instance-image-data";
import { uint8ToBase64 } from "../../utils/utils";

const sameBytes = (a: Uint8Array, b: Uint8Array) =>
  a.length === b.length && a.every((value, index) => value === b[index]);

/** What is kept of the image: the unit of its measures, as it is being edited, and its canvas. */
export const useUnitsConfig = () => {
  const instance = useWeave((state) => state.instance);
  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const measurementUnit = useStandaloneUseCase(
    (state) => state.measurement.unit,
  );
  const instanceLoading = useStandaloneUseCase(
    (state) => state.instanceLoading,
  );
  const saving = useStandaloneUseCase((state) => state.actions.saving);
  const setSaving = useStandaloneUseCase((state) => state.setSaving);
  const setMeasureUnit = useStandaloneUseCase((state) => state.setMeasureUnit);
  const { scale } = useMeasuresInfo();

  const saved = measurementUnit || "cms";
  const [unit, setUnit] = React.useState<string>(saved);

  React.useEffect(() => {
    setUnit(saved);
  }, [saved]);

  const trimmed = unit.trim();
  const unitChanged = trimmed.length > 0 && trimmed !== saved;

  // The canvas has changed when its state is not the one that was last kept. What
  // it was when the image finished loading is the first one that was kept.
  const keptCanvas = React.useRef<Uint8Array | null>(null);
  const [canvasChanged, setCanvasChanged] = React.useState(false);

  React.useEffect(() => {
    keptCanvas.current = null;
    setCanvasChanged(false);
  }, [managingImageId]);

  React.useEffect(() => {
    if (!instance || instanceLoading) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;
    const read = () => {
      const now = instance.getStore().getStateSnapshot();
      if (!keptCanvas.current) {
        keptCanvas.current = now;
        return;
      }
      setCanvasChanged(!sameBytes(keptCanvas.current, now));
    };
    const onState = () => {
      clearTimeout(timeout);
      timeout = setTimeout(read, 300);
    };

    const settle = setTimeout(read, 1200);
    instance.addEventListener("onStateChange", onState);
    return () => {
      clearTimeout(settle);
      clearTimeout(timeout);
      instance.removeEventListener("onStateChange", onState);
    };
  }, [instance, instanceLoading, managingImageId]);

  const mutationSave = useMutation({
    mutationFn: async (data: string) => {
      if (!managingImageId) {
        throw new Error("No managing image id");
      }
      return await putStandaloneInstanceImageData(
        instanceId,
        managingImageId,
        data,
      );
    },
    onMutate: () => setSaving(true),
    onSettled: () => setSaving(false),
  });

  const canSave = !!instance && !saving && (unitChanged || canvasChanged);

  const save = React.useCallback(() => {
    if (!instance) {
      return;
    }

    if (canvasChanged) {
      const snapshot = instance.getStore().getStateSnapshot();
      mutationSave.mutate(uint8ToBase64(snapshot), {
        onSuccess: () => {
          keptCanvas.current = snapshot;
          setCanvasChanged(false);
        },
      });
    }

    if (!unitChanged) {
      return;
    }

    const key = `weave.js_standalone_${instanceId}_${managingImageId}_config`;
    const finalConfiguration = merge(
      JSON.parse(sessionStorage.getItem(key) || "{}"),
      { measurement: { unit: trimmed } },
    );

    sessionStorage.setItem(key, JSON.stringify(finalConfiguration));

    instance.emitEvent("onMeasureReferenceChange", {
      unit: finalConfiguration.measurement.unit,
      unitPerPixel: scale,
    });

    setMeasureUnit(trimmed);
    setUnit(trimmed);
  }, [
    instance,
    instanceId,
    managingImageId,
    scale,
    setMeasureUnit,
    trimmed,
    canvasChanged,
    unitChanged,
    mutationSave,
  ]);

  return { unit, setUnit, canSave, save };
};

/** Same button as the SHARE of the rooms. */
export const SaveButton = ({
  canSave,
  onSave,
}: Readonly<{ canSave: boolean; onSave: () => void }>) => (
  <Button
    type="button"
    size="sm"
    disabled={!canSave}
    className="h-[28px] rounded-none px-3 font-inter text-xs cursor-pointer"
    onClick={onSave}
  >
    SAVE
  </Button>
);

export const UnitsSection = ({
  unit,
  onChange,
}: Readonly<{ unit: string; onChange: (unit: string) => void }>) => (
  <section aria-label="Units" className="shrink-0 px-[16px] py-[12px]">
    <h3 className="mb-[8px] font-inter text-xs font-medium">Units</h3>
    <div className="flex flex-col gap-[8px]">
      <InputText label="Units" value={unit} onChange={onChange} />
    </div>
  </section>
);
