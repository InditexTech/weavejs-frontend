// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { WeaveStateElement } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { PropertySection } from "./property-section";
import { InputText } from "../inputs/input-text";
import { FrameProperties } from "./frame-properties";

export function FrameTitleProperties() {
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

  if (!instance || !actualNode) return null;

  if (
    actualAction &&
    ["selectionTool"].includes(actualAction) &&
    !["frame"].includes(actualNode.type)
  ) {
    return null;
  }

  if (actualAction && !["selectionTool", "frameTool"].includes(actualAction))
    return null;

  return (
    <PropertySection title="Shape">
      <div className="grid grid-cols-2 gap-2 w-full">
        <div className="col-span-2">
          <InputText
            label="Frame title"
            align="right"
            placeholder="Frame XXX"
            value={`${actualNode.props.title ?? ""}`}
            onChange={(value) => {
              updateElement({
                ...actualNode,
                props: {
                  ...actualNode.props,
                  title: value,
                },
              });
            }}
          />
        </div>
        <FrameProperties />
      </div>
    </PropertySection>
  );
}
