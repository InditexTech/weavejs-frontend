// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { selectMeasure } from "@/components/room-components/measures/select-measure";
import Konva from "konva";
import { PencilRuler, Ruler, X } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useStandaloneUseCase } from "../../store/store";
import {
  ACTION,
  ANCHOR_ACTION,
  MeasureRow,
  MeasuresListLabel,
  MeasuresSteps,
  ReferenceBlock,
  ReferenceCard,
  ReferenceNotSet,
} from "@/components/room-components/measures/measures-parts";
import { HeaderAction } from "@/components/room-components/header-action";
import { RightSidebarTitle } from "../page/right-sidebar-title";
import { MeasureNode } from "../../nodes/measure/measure";
import { useMeasuresInfo } from "../../hooks/use-measures-info";
import { MEASURE_NODE_TYPE } from "../../nodes/measure/constants";

type Kind = "reference" | "derived" | "pending";

const kindOf = (measure: Konva.Group): Kind => {
  if (measure.getAttr("realMeasure") !== undefined) return "reference";
  return Number.isNaN(parseFloat(measure.getAttr("unitPerPixel")))
    ? "pending"
    : "derived";
};

/**
 * The measures of the image. The line that gave the scale is at the top, and it
 * is the scale: its real length against its pixels. The others are listed under
 * it, edge to edge, with their length in the unit of the scale.
 */
export const Measures = () => {
  const instance = useWeave((state) => state.instance);
  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const activeSidebar = useStandaloneUseCase((state) => state.sidebar.active);
  const measureUnit = useStandaloneUseCase((state) => state.measurement.unit);
  const setMeasureId = useStandaloneUseCase((state) => state.setMeasureId);
  const setMeasurementDefinitionOpen = useStandaloneUseCase(
    (state) => state.setMeasurementDefinitionOpen,
  );

  const { scale, measures } = useMeasuresInfo();

  const references = measures.filter((m) => kindOf(m) === "reference");
  const others = measures.filter((m) => kindOf(m) !== "reference");
  const scaleSet = references.length > 0 && !!scale && !Number.isNaN(scale);

  // the lengths that turn from pixels into units flash once, when the scale locks in
  const wasSet = React.useRef(scaleSet);
  const [flash, setFlash] = React.useState(false);
  React.useEffect(() => {
    if (scaleSet && !wasSet.current) {
      setFlash(true);
      const timeout = setTimeout(() => setFlash(false), 700);
      wasSet.current = true;
      return () => clearTimeout(timeout);
    }
    wasSet.current = scaleSet;
  }, [scaleSet]);

  if (activeSidebar !== "measures") {
    return null;
  }

  const handler = instance?.getNodeHandler<MeasureNode>(MEASURE_NODE_TYPE);

  const define = (measure: Konva.Group) => {
    setMeasureId(measure.getAttr("id") as string);
    setMeasurementDefinitionOpen(true);
  };

  const clear = (measure: Konva.Group) => {
    if (!instance) return;
    const config = JSON.parse(
      sessionStorage.getItem(
        `weave.js_standalone_${instanceId}_${managingImageId}_config`,
      ) || "{}",
    );
    instance.emitEvent("onMeasureChange", {
      nodeId: measure.getAttr("id"),
      unit: config.measurement?.unit,
    });
  };

  const select = (measure: Konva.Group) =>
    selectMeasure(instance, measure.getAttr("id") as string);

  const startMeasuring = () => instance?.triggerAction("customMeasureTool", {});

  const px = (measure: Konva.Group) =>
    handler ? handler.getDistance(measure) : 0;

  const header = (
    <div className="flex h-[44px] shrink-0 items-center border-b border-[#e5e5e5] px-[12px]">
      <RightSidebarTitle />
    </div>
  );

  if (measures.length === 0) {
    return (
      <MeasuresSteps
        header={header}
        secondStep="Enter its length"
        onStart={startMeasuring}
      />
    );
  }

  return (
    <div className="flex h-full w-full flex-col">
      {header}
      <ScrollArea className="min-h-0 flex-1">
        {scaleSet ? (
          <ReferenceBlock
            scaleLabel={`${scale?.toFixed(2)} px / ${measureUnit}`}
          >
            {references.map((measure, index) => (
              <ReferenceCard
                key={measure.getAttr("id")}
                first={index === 0}
                onSelect={() => select(measure)}
                value={String(measure.getAttr("realMeasure"))}
                unit={measureUnit ?? ""}
                pixels={px(measure)}
                actions={
                  <>
                    <HeaderAction
                      ariaLabel="Change its length"
                      label="Change its length"
                      tooltipAlign="center"
                      className={ANCHOR_ACTION}
                      icon={<PencilRuler size={16} strokeWidth={1.25} />}
                      onClick={() => define(measure)}
                    />
                    <HeaderAction
                      ariaLabel="Stop using it as the reference"
                      label="Stop using it as the reference"
                      tooltipAlign="center"
                      className={ANCHOR_ACTION}
                      icon={<X size={16} strokeWidth={1.25} />}
                      onClick={() => clear(measure)}
                    />
                  </>
                }
              />
            ))}
          </ReferenceBlock>
        ) : (
          <ReferenceNotSet
            hint="Pick one line and give it a real length. Every other line follows."
            primaryLabel="Set length"
            onPrimary={() => define(others[0])}
            onDraw={startMeasuring}
          />
        )}
        {others.length > 0 && (
          <MeasuresListLabel>{scaleSet ? "Others" : "Lines"}</MeasuresListLabel>
        )}
        {others.map((measure) => {
          const derived = kindOf(measure) === "derived";
          const unitPerPixel = parseFloat(measure.getAttr("unitPerPixel"));
          return (
            <MeasureRow
              key={measure.getAttr("id")}
              onSelect={() => select(measure)}
              value={
                derived
                  ? (px(measure) / unitPerPixel).toFixed(2)
                  : px(measure).toFixed(2)
              }
              unit={derived ? (measureUnit ?? "") : "px"}
              note={derived ? "From the scale" : "Waiting for the scale"}
              flashing={derived && flash}
              pixels={derived ? px(measure) : undefined}
              actions={
                <HeaderAction
                  ariaLabel="Give it a real length"
                  label="Give it a real length"
                  tooltipAlign="center"
                  className={ACTION}
                  icon={<Ruler size={16} strokeWidth={1.25} />}
                  onClick={() => define(measure)}
                />
              }
            />
          );
        })}
      </ScrollArea>
    </div>
  );
};
