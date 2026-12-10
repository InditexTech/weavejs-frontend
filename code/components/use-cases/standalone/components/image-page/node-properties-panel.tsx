// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import type Konva from "konva";
import { EyeOff, Ruler } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import type { WeaveActionPropsChangeEvent } from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { HeaderAction } from "@/components/room-components/header-action";
import { SidebarHeader } from "@/components/room-components/sidebar-header";
import { useNodeActionName } from "@/components/room-components/overlay/hooks/use-node-action-name";
import { MetaProperties } from "@/components/room-components/node-properties/meta-properties";
import { PositionProperties } from "@/components/room-components/node-properties/position-properties";
import { SizeProperties } from "@/components/room-components/node-properties/size-properties";
import { AppearanceProperties } from "@/components/room-components/node-properties/appearance-properties";
import { TypographyProperties } from "@/components/room-components/node-properties/typography-properties";
import { FillProperties } from "@/components/room-components/node-properties/fill-properties";
import { StrokeProperties } from "@/components/room-components/node-properties/stroke-properties";
import { RoomExportSection } from "@/components/room/room.export-section";
import {
  MeasureActions,
  MeasureButton,
  MeasureReading,
} from "@/components/room-components/measures/measure-reading";
import { useTextNodeEditing } from "@/components/room-components/overlay/text-toolbar/use-text-node-editing";
import { useStandaloneUseCase } from "../../store/store";
import { useMeasuresInfo } from "../../hooks/use-measures-info";
import { MEASURE_NODE_TYPE } from "../../nodes/measure/constants";
import type { MeasureNode } from "../../nodes/measure/measure";

/** The tools of the canvas that draw a node whose properties are set before it is drawn. */
const CREATE_ACTIONS = [
  "rectangleTool",
  "strokeTool",
  "brushTool",
  "richTextTool",
];

/**
 * Whether the properties of the node, or of the tool, are what the sidebar
 * shows. The nodes of a standalone room are rectangles, strokes, texts,
 * measures and its image, so a measure has a panel of its own.
 */
export function useNodePropertiesTarget() {
  const actualAction = useWeave((state) => state.actions.actual);
  const node = useWeave((state) => state.selection.node);
  const nodes = useWeave((state) => state.selection.nodes);

  const editingText = useTextNodeEditing();

  const creating = !!actualAction && CREATE_ACTIONS.includes(actualAction);
  const selected = nodes.length > 0 && actualAction === "selectionTool";

  return { open: creating || selected || editingText, creating, node, nodes };
}

/**
 * A selected measure, reading first: its value in the unit is what is seen, the
 * role it has (the reference, or from the scale) is the label above it, and
 * its pixels and the scale are the quiet line under it.
 */
const MeasureProperties = ({ nodeInstance }: { nodeInstance: Konva.Node }) => {
  const instance = useWeave((state) => state.instance);
  const unit = useStandaloneUseCase((state) => state.measurement.unit) ?? "";
  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const managingImageId = useStandaloneUseCase(
    (state) => state.managing.imageId,
  );
  const setMeasureId = useStandaloneUseCase((state) => state.setMeasureId);
  const setMeasurementDefinitionOpen = useStandaloneUseCase(
    (state) => state.setMeasurementDefinitionOpen,
  );
  const { scale, measures } = useMeasuresInfo();

  const handler = instance?.getNodeHandler<MeasureNode>(MEASURE_NODE_TYPE);
  const px = handler?.getDistance(nodeInstance as Konva.Group) ?? 0;
  const real = nodeInstance.getAttr("realMeasure");
  const isReference = real !== undefined;
  const unitPerPixel = parseFloat(nodeInstance.getAttr("unitPerPixel"));
  const scaled = !isReference && !Number.isNaN(unitPerPixel);

  const references = measures.filter(
    (measure) => measure.getAttr("realMeasure") !== undefined,
  );
  const referenceIndex = references.findIndex(
    (measure) => measure.getAttr("id") === nodeInstance.getAttr("id"),
  );
  const scaleText =
    scale && !Number.isNaN(scale) ? `${scale.toFixed(2)} px / ${unit}` : "";

  const define = () => {
    setMeasureId(nodeInstance.getAttr("id") as string);
    setMeasurementDefinitionOpen(true);
  };

  const clearReference = () => {
    if (!instance) return;
    const config = JSON.parse(
      sessionStorage.getItem(
        `weave.js_standalone_${instanceId}_${managingImageId}_config`,
      ) || "{}",
    );
    instance.emitEvent("onMeasureChange", {
      nodeId: nodeInstance.getAttr("id"),
      unit: config.measurement?.unit,
    });
  };

  return (
    <MeasureReading
      role={isReference ? "reference" : scaled ? "scaled" : "unscaled"}
      value={
        isReference
          ? String(real)
          : scaled
            ? (px / unitPerPixel).toFixed(2)
            : px.toFixed(2)
      }
      unit={isReference || scaled ? unit : "px"}
      detail={
        isReference
          ? `= ${px.toFixed(2)} px${scaleText && ` · scale ${scaleText}`}`
          : scaled
            ? `${px.toFixed(2)} px${scaleText && ` · scale ${scaleText}`}`
            : "Give one line a real length and every line reads in units."
      }
      badgeNote={
        isReference && references.length > 1
          ? `${referenceIndex + 1} of ${references.length}`
          : undefined
      }
    >
      {isReference && references.length > 1 && (
        <p className="m-0 border-b border-[#e5e5e5] px-3 py-3 font-inter text-xs text-[#757575]">
          The scale averages{" "}
          <b className="font-medium text-[#1a1a1a]">
            {references.length} references
          </b>
          . Remove one to avoid drift.
        </p>
      )}
      <MeasureActions>
        {isReference ? (
          <>
            <MeasureButton
              icon={<Ruler size={14} strokeWidth={1.5} />}
              onClick={define}
            >
              Change length
            </MeasureButton>
            <MeasureButton ghost onClick={clearReference}>
              Stop using as reference
            </MeasureButton>
          </>
        ) : (
          <MeasureButton
            primary={!scaled}
            icon={<Ruler size={14} strokeWidth={1.5} />}
            onClick={define}
          >
            {scaled ? "Use as reference instead" : "Set real length"}
          </MeasureButton>
        )}
      </MeasureActions>
    </MeasureReading>
  );
};

/**
 * Keeps the store the property sections read in step with the canvas. It lives
 * in the page, not in the panel: the panel only mounts once a tool is active,
 * after the tool has already announced the props it will create with.
 */
export function useStandaloneNodePropertiesSync() {
  const instance = useWeave((state) => state.instance);
  const { creating, node, nodes } = useNodePropertiesTarget();
  const setNodePropertiesAction = useCollaborationRoom(
    (state) => state.setNodePropertiesAction,
  );
  const setNodePropertiesCreateProps = useCollaborationRoom(
    (state) => state.setNodePropertiesCreateProps,
  );

  React.useEffect(() => {
    setNodePropertiesAction(creating ? "create" : "update");
  }, [creating, node, nodes, setNodePropertiesAction]);

  React.useEffect(() => {
    if (!instance) return;

    const handlePropsChange = ({ props }: WeaveActionPropsChangeEvent) => {
      setNodePropertiesCreateProps(props);
    };

    instance.addEventListener("onPropsChange", handlePropsChange);
    return () => {
      instance.removeEventListener("onPropsChange", handlePropsChange);
    };
  }, [instance, setNodePropertiesCreateProps]);
}

/**
 * The properties of what is selected on the image, at the right as they are
 * in a room: the same sections, for the nodes the image can hold.
 */
export const StandaloneNodeProperties = ({
  busy = false,
  onExportingChange,
}: Readonly<{
  busy?: boolean;
  onExportingChange?: (exporting: boolean) => void;
}>) => {
  const instance = useWeave((state) => state.instance);
  const { creating, node, nodes } = useNodePropertiesTarget();

  const title = useNodeActionName();
  const imageId = useStandaloneUseCase((state) => state.managing.imageId);

  const single = !creating && nodes.length === 1 ? nodes[0] : undefined;
  const isMeasure = node?.type === MEASURE_NODE_TYPE && !creating;

  return (
    <>
      <SidebarHeader
        actions={
          !creating && (
            <HeaderAction
              icon={<EyeOff />}
              ariaLabel="Hide or show"
              label="Hide or show"
              onClick={() => {
                if (!instance) return;
                for (const selected of nodes) {
                  if (instance.allNodesVisible([selected.instance])) {
                    instance.hideNode(selected.instance);
                  } else {
                    instance.showNode(selected.instance);
                  }
                }
              }}
            />
          )
        }
      >
        <span className="font-inter text-[13px] font-normal">{title}</span>
      </SidebarHeader>
      <ScrollArea className="min-h-0 w-full flex-1">
        <div className="flex w-full flex-col">
          {isMeasure && single && (
            <>
              <MeasureProperties nodeInstance={single.instance} />
              <RoomExportSection
                pdf={false}
                alwaysVisible
                nodeId={imageId}
                disabled={busy}
                onExportingChange={onExportingChange}
              />
            </>
          )}
          {!isMeasure && (
            <>
              <MetaProperties />
              <PositionProperties />
              <SizeProperties />
              <AppearanceProperties />
              <TypographyProperties />
              <FillProperties />
              <StrokeProperties />
            </>
          )}
          {!creating && nodes.length > 1 && (
            <p className="m-0 px-3 py-3 font-inter text-xs text-[#757575]">
              {nodes.length} elements selected. Select one to edit its
              properties.
            </p>
          )}
        </div>
      </ScrollArea>
    </>
  );
};
