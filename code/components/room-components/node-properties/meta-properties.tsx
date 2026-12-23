// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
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

  const imageInfo =
    nodePropertiesAction === "update" &&
    ["image", "image-with-title"].includes(actualNode?.type ?? "")
      ? actualNode?.props.imageInfo
      : undefined;

  // only an image has anything here: its real size, which cannot be edited
  if (!imageInfo) return null;

  if (nodes && nodes.length > 1) return null;

  if (!instance || !actualNode) return null;

  if (actualAction && !["selectionTool"].includes(actualAction)) return null;

  return (
    <div className="px-3 py-3 border-b border-[#e5e5e5]">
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
    </div>
  );
}
