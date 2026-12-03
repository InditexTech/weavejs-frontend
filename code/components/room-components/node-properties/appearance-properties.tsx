// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { PENS_AND_ERASER_AVAILABLE } from "@/lib/pens-eraser/availability";
import React from "react";
import { PropertySection } from "./property-section";
import { WeaveStateElement } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { InputNumber } from "../inputs/input-number";
import { InputColor } from "../inputs/input-color";
import { ArrowProperties } from "./arrow-properties";
import { StickyNoteColorSelect } from "../inputs/sticky-note-color-select";
import {
  DEFAULT_STICKY_NOTE_COLOR,
  STICKY_NOTE_LABEL_DEFAULTS,
} from "@inditextech/weave-sdk";

export function AppearanceProperties() {
  const instance = useWeave((state) => state.instance);
  const node = useWeave((state) => state.selection.node);
  const nodes = useWeave((state) => state.selection.nodes);
  const actualAction = useWeave((state) => state.actions.actual);

  const nodePropertiesAction = useCollaborationRoom(
    (state) => state.nodeProperties.action,
  );

  const nodeCreateProps = useCollaborationRoom(
    (state) => state.nodeProperties.createProps,
  );

  const actualNode = React.useMemo(() => {
    if (actualAction && nodePropertiesAction === "create") {
      return {
        key: "creating",
        type: "undefined",
        props: {
          ...nodeCreateProps,
        },
      };
    }
    if (node && nodePropertiesAction === "update") {
      return node;
    }
    return undefined;
  }, [actualAction, node, nodePropertiesAction, nodeCreateProps]);

  const updateElement = React.useCallback(
    (updatedNode: WeaveStateElement) => {
      if (!instance) return;
      if (actualAction && nodePropertiesAction === "create") {
        instance.updatePropsAction(actualAction, updatedNode.props);
      }
      if (nodePropertiesAction === "update") {
        instance.updateNode(updatedNode);
      }
    },
    [instance, actualAction, nodePropertiesAction],
  );

  if (nodes && nodes.length > 1) return null;

  if (!instance || !actualAction || !actualNode) return null;

  if (["mask", "fuzzy-mask"].includes(node?.type ?? "")) {
    return null;
  }

  if (!actualAction && !actualNode) return null;

  if (["frameTool"].includes(actualAction)) return null;

  // The pen section carries the brush's opacity.
  if (PENS_AND_ERASER_AVAILABLE && actualAction === "brushTool") return null;

  const isColorToken =
    actualNode.type === "color-token" || actualAction === "colorTokenTool";

  const isStickyNote =
    actualNode.type === "sticky-note" || actualAction === "stickyNoteTool";

  const updateProp = (props: Record<string, unknown>) => {
    updateElement({
      ...actualNode,
      props: { ...actualNode.props, ...props },
    } as WeaveStateElement);
  };

  return (
    <PropertySection title="Appearance">
      {/* <div className="w-full flex justify-between items-center gap-3">
        <div className="cursor-pointer hover:no-underline items-center py-0">
          <span className="text-[13px] font-inter font-light">
            Appearance
          </span>
        </div>
      </div> */}
      <div className="grid grid-cols-2 gap-2 w-full">
        {isColorToken && (
          <div className="col-span-2">
            <InputColor
              label="Color token (#RGBA)"
              value={actualNode.props.colorToken}
              onChange={(value) => updateProp({ colorToken: value })}
            />
          </div>
        )}
        {actualAction !== "colorTokenTool" && (
          <div className="col-span-1">
            <InputNumber
              label="Opacity %"
              max={100}
              min={0}
              value={(actualNode.props.opacity ?? 1) * 100}
              onChange={(value) => {
                const updatedNode: WeaveStateElement = {
                  ...actualNode,
                  props: {
                    ...actualNode.props,
                    opacity: value / 100,
                  },
                };
                updateElement(updatedNode);
              }}
            />
          </div>
        )}
        {isStickyNote && (
          <>
            <InputNumber
              label="Padding X"
              min={0}
              max={100}
              value={
                actualNode.props.labelPaddingX ??
                STICKY_NOTE_LABEL_DEFAULTS.labelPaddingX
              }
              onChange={(value) => updateProp({ labelPaddingX: value })}
            />
            <InputNumber
              label="Padding Y"
              min={0}
              max={100}
              value={
                actualNode.props.labelPaddingY ??
                STICKY_NOTE_LABEL_DEFAULTS.labelPaddingY
              }
              onChange={(value) => updateProp({ labelPaddingY: value })}
            />
            <div className="col-span-2">
              <StickyNoteColorSelect
                variant="grid" // "grid" | "menu" | "notes"
                value={actualNode.props.color ?? DEFAULT_STICKY_NOTE_COLOR}
                onChange={(value) => updateProp({ color: value })}
              />
            </div>
          </>
        )}
        {["rectangle"].includes(actualNode.type) && (
          <InputNumber
            label="Radius"
            value={actualNode.props.cornerRadius ?? 0}
            onChange={(value) => {
              const updatedNode: WeaveStateElement = {
                ...actualNode,
                props: {
                  ...actualNode.props,
                  cornerRadius: value,
                },
              };
              updateElement(updatedNode);
            }}
          />
        )}
        <ArrowProperties />
      </div>
    </PropertySection>
  );
}
