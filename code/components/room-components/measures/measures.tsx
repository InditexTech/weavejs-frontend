// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { selectMeasure } from "./select-measure";
import { useStartMeasure } from "./use-start-measure";
import type Konva from "konva";
import { Ruler, X } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { SidebarHeader } from "../sidebar-header";
import { SidebarSelector } from "../sidebar-selector";
import { HeaderAction } from "../header-action";
import {
  ACTION,
  ANCHOR_ACTION,
  MeasureRow,
  MeasuresListLabel,
  MeasuresSteps,
  ReferenceBlock,
  ReferenceCard,
  ReferenceNotSet,
} from "./measures-parts";
import { useReferenceMeasure, useRoomMeasures } from "./use-reference-measure";

/**
 * The measures of the page. The line that gave the scale is at the top, and it
 * is the scale: its length in the unit against its pixels. The others are listed
 * under it, edge to edge, with their length in that unit.
 */
export const Measures = () => {
  const instance = useWeave((state) => state.instance);
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);

  const {
    measures,
    units,
    referenceUnits,
    pixelsPerUnit,
    distanceOf,
    isReference,
  } = useRoomMeasures();
  const { set: setReference, clear: clearReference } = useReferenceMeasure();

  const references = measures.filter(isReference);
  const others = measures.filter((m) => !isReference(m));
  const scaleSet = references.length > 0 && pixelsPerUnit !== null;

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

  const startMeasure = useStartMeasure();

  if (sidebarActive !== SIDEBAR_ELEMENTS.measures) {
    return null;
  }

  const select = (measure: Konva.Group) =>
    selectMeasure(instance, measure.getAttr("id") as string);

  const startMeasuring = () => startMeasure();

  const header = (
    <SidebarHeader>
      <SidebarSelector title="Measures" />
    </SidebarHeader>
  );

  if (measures.length === 0) {
    return (
      <MeasuresSteps
        className="pointer-events-auto"
        header={header}
        secondStep="Set it as the reference"
        onStart={startMeasuring}
      />
    );
  }

  return (
    <div className="flex h-full w-full flex-col pointer-events-auto">
      {header}
      <ScrollArea className="min-h-0 flex-1">
        {scaleSet ? (
          <ReferenceBlock
            scaleLabel={`${pixelsPerUnit?.toFixed(2)} px / ${units}`}
          >
            {references.map((measure, index) => (
              <ReferenceCard
                key={measure.getAttr("id")}
                first={index === 0}
                onSelect={() => select(measure)}
                value={String(referenceUnits)}
                unit={units}
                pixels={distanceOf(measure)}
                actions={
                  <HeaderAction
                    ariaLabel="Stop using it as the reference"
                    label="Stop using it as the reference"
                    tooltipAlign="center"
                    className={ANCHOR_ACTION}
                    icon={<X size={16} strokeWidth={1.25} />}
                    onClick={clearReference}
                  />
                }
              />
            ))}
          </ReferenceBlock>
        ) : (
          <ReferenceNotSet
            hint={`Pick one line as the reference. It stands for ${referenceUnits} ${units}, and every other line follows.`}
            primaryLabel="Use the first line"
            onPrimary={() => setReference(others[0])}
            onDraw={startMeasuring}
          />
        )}
        {others.length > 0 && (
          <MeasuresListLabel>{scaleSet ? "Others" : "Lines"}</MeasuresListLabel>
        )}
        {others.map((measure) => {
          const px = distanceOf(measure);
          const scaled = pixelsPerUnit !== null;
          return (
            <MeasureRow
              key={measure.getAttr("id")}
              onSelect={() => select(measure)}
              value={scaled ? (px / pixelsPerUnit).toFixed(2) : px.toFixed(2)}
              unit={scaled ? units : "px"}
              note={scaled ? "From the scale" : "Waiting for the scale"}
              flashing={flash && scaled}
              pixels={scaled ? px : undefined}
              actions={
                <HeaderAction
                  ariaLabel="Set as reference measure"
                  label="Set as reference measure"
                  tooltipAlign="center"
                  className={ACTION}
                  icon={<Ruler size={16} strokeWidth={1.25} />}
                  onClick={() => setReference(measure)}
                />
              }
            />
          );
        })}
      </ScrollArea>
    </div>
  );
};
