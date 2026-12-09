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
import { PropertySection } from "@/components/room-components/node-properties/property-section";
import { MetaProperties } from "@/components/room-components/node-properties/meta-properties";
import { PositionProperties } from "@/components/room-components/node-properties/position-properties";
import { SizeProperties } from "@/components/room-components/node-properties/size-properties";
import { AppearanceProperties } from "@/components/room-components/node-properties/appearance-properties";
import { TypographyProperties } from "@/components/room-components/node-properties/typography-properties";
import { FillProperties } from "@/components/room-components/node-properties/fill-properties";
import { StrokeProperties } from "@/components/room-components/node-properties/stroke-properties";
import { useStandaloneUseCase } from "../../store/store";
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

  const creating = !!actualAction && CREATE_ACTIONS.includes(actualAction);
  const selected = nodes.length > 0 && actualAction === "selectionTool";

  return { open: creating || selected, creating, node, nodes };
}

const MeasureProperties = ({ nodeInstance }: { nodeInstance: Konva.Node }) => {
  const instance = useWeave((state) => state.instance);
  const unit = useStandaloneUseCase((state) => state.measurement.unit);
  const setMeasureId = useStandaloneUseCase((state) => state.setMeasureId);
  const setMeasurementDefinitionOpen = useStandaloneUseCase(
    (state) => state.setMeasurementDefinitionOpen,
  );

  const handler = instance?.getNodeHandler<MeasureNode>(MEASURE_NODE_TYPE);
  const distance = handler?.getDistance(nodeInstance as Konva.Group);
  const real = nodeInstance.getAttr("realMeasure");

  return (
    <PropertySection title="Measure">
      <dl className="m-0 grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 font-inter text-xs">
        <dt className="text-[#8c8c8c]">Distance</dt>
        <dd className="m-0 text-right tabular-nums">
          {distance === undefined ? "-" : `${distance.toFixed(2)} px`}
        </dd>
        <dt className="text-[#8c8c8c]">Real length</dt>
        <dd className="m-0 text-right tabular-nums">
          {real ? `${real} ${unit ?? ""}` : "Not set"}
        </dd>
      </dl>
      <button
        type="button"
        className="mt-1 flex h-[32px] w-full cursor-pointer items-center justify-center gap-2 border border-[#c9c9c9] font-inter text-xs transition-colors hover:bg-[#f0f0f0] active:scale-[0.97] motion-reduce:transition-none"
        onClick={() => {
          setMeasureId(nodeInstance.getAttr("id") as string);
          setMeasurementDefinitionOpen(true);
        }}
      >
        <Ruler size={14} strokeWidth={1.5} />
        {real ? "Change real length" : "Set real length"}
      </button>
    </PropertySection>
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
export const StandaloneNodeProperties = () => {
  const instance = useWeave((state) => state.instance);
  const { creating, node, nodes } = useNodePropertiesTarget();

  const title = useNodeActionName();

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
            <MeasureProperties nodeInstance={single.instance} />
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
