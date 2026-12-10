// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { WeaveSelection } from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import { MEASURE_NODE_TYPE } from "@/components/use-cases/standalone/nodes/measure/constants";
import { isRichTextNode } from "../text-toolbar/types";
import { useTextNodeEditing } from "../text-toolbar/use-text-node-editing";
import { WEAVE_IMAGE_TOOL_ACTION_NAME } from "@inditextech/weave-sdk";
import {
  STROKE_ERASER_LABEL,
  STROKE_ERASER_TOOL,
} from "@/lib/pens-eraser/tool";

export const useNodeActionName = () => {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);
  const node = useWeave((state) => state.selection.node);
  const nodes = useWeave((state) => state.selection.nodes);
  const setNode = useWeave((state) => state.setNode);

  const nodePropertiesAction = useCollaborationRoom(
    (state) => state.nodeProperties.action,
  );
  const editingText = useTextNodeEditing();

  const nodeType = React.useMemo(() => {
    switch (node?.type) {
      case "measure":
        return "Measure";
      case MEASURE_NODE_TYPE:
        return "Measure";
      case "group":
        return "Group";
      case "rectangle":
        return "Rectangle";
      case "ellipse":
        return "Ellipse";
      case "sticky-note":
        return "Sticky note";
      case "regular-polygon":
        return "Regular Polygon";
      case "polygon":
        return "Polygon";
      case "stroke":
        return "Stroke";
      case "stroke-single":
        return "Stroke";
      case "line":
        if (node.props.points?.length && node.props.points.length === 4) {
          return "Line";
        } else {
          return "Vector path";
        }
      case "connector":
        return "Connector";
      case "text":
        return isRichTextNode(node.props ?? {}) ? "Rich text" : "Text";
      case "video":
        return "Video";
      case "image-template":
        return "Image Template";
      case "image":
        return "Image";
      case "image-with-title":
        return "Image";
      case "star":
        return "Star";
      case "arrow":
        return "Arrow";
      case "color-token":
        return "Color Token";
      case "frame":
        return "Frame";
      case "mask":
        return "Mask";
      case "fuzzy-mask":
        return "Mask";

      default:
        return "Unknown";
    }
  }, [node]);

  const actionType = React.useMemo(() => {
    switch (actualAction) {
      case "measureTool":
        return "Measure";
      case "rectangleTool":
        return "Rectangle";
      case "ellipseTool":
        return "Ellipse";
      case "stickyNoteTool":
        return "Sticky note";
      case "regularPolygonTool":
        return "Regular Polygon";
      case "polygonTool":
        return "Polygon";
      case "brushTool":
        return "Stroke";
      case WEAVE_IMAGE_TOOL_ACTION_NAME:
        return "Image";
      case "starTool":
        return "Star";
      case "strokeTool":
        return "Stroke";
      case "arrowTool":
        return "Stroke";
      case "colorTokenTool":
        return "Color Token";
      case "frameTool":
        return "Frame";
      case "textTool":
        return "Text";
      case "richTextTool":
        return "Rich text";
      case "maskTool":
        return "Mask";
      case "fuzzyMaskTool":
        return "Mask";
      case "moveTool":
        return "Move";
      case "maskEraserTool":
        return "Eraser";
      case STROKE_ERASER_TOOL:
        return STROKE_ERASER_LABEL;
      default:
        return "Unknown";
    }
  }, [actualAction]);

  React.useEffect(() => {
    if (!instance) return;

    function handleOnNodeChange({ node }: WeaveSelection) {
      setNode(node);
    }

    instance.addEventListener("onNodeChange", handleOnNodeChange);

    return () => {
      instance.removeEventListener("onNodeChange", handleOnNodeChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node, instance]);

  const name = React.useMemo(() => {
    if (nodes && nodes.length > 1) {
      return "Selection";
    }
    if (nodePropertiesAction === "create") {
      return actionType;
    }
    // a text that has just been made is edited before the selection knows of it
    if (!node && editingText) {
      return "Text";
    }
    return nodeType;
  }, [nodes, node, nodeType, actionType, nodePropertiesAction, editingText]);

  return name;
};
