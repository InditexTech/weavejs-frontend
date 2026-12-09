// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import React from "react";
import { Ruler } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useStandaloneUseCase } from "../../store/store";
import Konva from "konva";
import { useMeasuresInfo } from "../../hooks/use-measures-info";

export function MeasureDefinitionDialog() {
  const clickedOutsideRef = React.useRef(false);
  const instance = useWeave((state) => state.instance);

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const measureId = useStandaloneUseCase(
    (state) => state.measurement.measureId,
  );
  const measureDefinitionOpen = useStandaloneUseCase(
    (state) => state.measurement.open,
  );
  const setMeasurementDefinitionOpen = useStandaloneUseCase(
    (state) => state.setMeasurementDefinitionOpen,
  );

  const { scale } = useMeasuresInfo();

  const [unit, setUnit] = React.useState<string>("");
  const [inputMeasure, setInputMeasure] = React.useState<string>("");

  React.useEffect(() => {
    if (!instance) {
      return;
    }

    const actualSavedConfig = JSON.parse(
      sessionStorage.getItem(
        `weave.js_standalone_${instanceId}_${managingImageId}_config`,
      ) || "{}",
    );

    if (actualSavedConfig.measurement) {
      setUnit(actualSavedConfig.measurement.unit || "");
    }

    const stage = instance.getStage();

    if (stage && measureId) {
      const measure = stage.findOne<Konva.Group>(`#${measureId}`);

      if (!measure) {
        return;
      }

      if (measure.getAttr("realMeasure") === undefined) {
        setInputMeasure("");
        return;
      }

      setInputMeasure(measure.getAttr("realMeasure").toString());
    }
  }, [instance, instanceId, managingImageId, measureId, measureDefinitionOpen]);

  const canClose = !!scale && !Number.isNaN(scale);

  const save = () => {
    if (!instance || !measureId || inputMeasure === "") {
      return;
    }

    instance.emitEvent("onMeasureChange", {
      nodeId: measureId,
      realMeasure: Number.parseFloat(inputMeasure),
    });

    setMeasurementDefinitionOpen(false);
  };

  return (
    <Dialog
      modal={false}
      open={measureDefinitionOpen}
      onOpenChange={(open) => {
        if (!clickedOutsideRef.current) {
          setMeasurementDefinitionOpen(open);
        }
        clickedOutsideRef.current = false;
      }}
    >
      <DialogContent
        size="sm"
        className="gap-0 border border-[#e4e6eb] bg-white p-0 text-[#1b1d22]"
        onPointerDownOutside={(e) => {
          e.preventDefault();
          clickedOutsideRef.current = true;
        }}
        onEscapeKeyDown={(e) => {
          if (!canClose) {
            e.preventDefault();
          }
        }}
      >
        <div className="flex gap-3 p-4">
          <div
            aria-hidden="true"
            className="confirm-icon flex size-8 shrink-0 items-center justify-center border border-[#0d99ff]/30 bg-[#e6f4ff] text-[#0a6fb8]"
          >
            <Ruler size={16} strokeWidth={1.5} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <DialogTitle className="text-lg font-normal leading-6 tracking-[-0.01em]">
              Explicit measure
            </DialogTitle>
            <DialogDescription className="text-[12.5px] leading-[1.55] text-[#5b606b]">
              Define the explicit measurement for the selected measure.
            </DialogDescription>
            <div className="mt-3 flex items-center gap-2">
              <Input
                type="text"
                inputMode="decimal"
                aria-label="Measure"
                autoFocus
                className="h-9 w-[200px] rounded-none border-[#e4e6eb] bg-white text-right text-sm font-normal text-[#1b1d22] shadow-none focus-visible:border-[#0d99ff] focus-visible:ring-0"
                value={inputMeasure}
                onChange={(e) => {
                  setInputMeasure(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    save();
                  }
                }}
                onFocus={() => {
                  window.weaveOnFieldFocus = true;
                }}
                onBlurCapture={() => {
                  window.weaveOnFieldFocus = false;
                }}
              />
              <span className="text-sm text-[#5b606b]">{unit}</span>
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2 border-t border-[#e4e6eb] bg-[#f6f7f9] px-4 py-2.5">
          {canClose && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="cursor-pointer font-inter rounded-none bg-white text-xs text-[#1b1d22] shadow-[inset_0_0_0_1px_#e4e6eb] hover:bg-[#eceef2]"
              onClick={() => setMeasurementDefinitionOpen(false)}
            >
              CANCEL
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            disabled={inputMeasure === ""}
            className="cursor-pointer font-inter rounded-none bg-[#1b1d22] text-xs text-white hover:bg-black"
            onClick={save}
          >
            SAVE
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
