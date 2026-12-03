// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { WeaveStateElement } from "@inditextech/weave-types";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { InputText } from "../inputs/input-text";
import { InputNumber } from "../inputs/input-number";

export function MetaProperties() {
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

  const imageInfo =
    nodePropertiesAction === "update" &&
    ["image", "image-with-title"].includes(actualNode?.type ?? "")
      ? actualNode?.props.imageInfo
      : undefined;

  if (nodes && nodes.length > 1) return null;

  if (!instance || !actualNode) return null;

  if (!actualAction && !actualNode) return null;

  if (actualAction && !["selectionTool"].includes(actualAction)) return null;

  return (
    <div className="px-3 py-3 border-b border-[#e5e5e5] flex flex-col gap-2">
      {/* <div className="w-full flex justify-between items-center gap-3">
        <div className="cursor-pointer hover:no-underline items-center py-0">
          <span className="text-[13px] font-inter font-light">
            Metadata
          </span>
        </div>
      </div> */}
      <div className="grid grid-cols-1 gap-3 w-full">
        <InputText
          label="Name"
          value={`${actualNode.props.nodeName ?? actualNode.props.id}`}
          onChange={(value) => {
            const updatedNode: WeaveStateElement = {
              ...actualNode,
              props: {
                ...actualNode.props,
                nodeName: value,
              },
            };
            updateElement(updatedNode);
          }}
        />
        {imageInfo && (
          <div className="grid grid-cols-2 gap-2 w-full">
            <InputNumber
              label="Real W"
              value={imageInfo.width ?? 0}
              disabled={true}
            />
            <InputNumber
              label="Real H"
              value={imageInfo.height ?? 0}
              disabled={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}
