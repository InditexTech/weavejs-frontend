// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type Konva from "konva";
import type {
  Weave,
  WeaveNodesSelectionPlugin,
  WeaveStageZoomPlugin,
} from "@inditextech/weave-sdk";

type SelectableNode = Konva.Node & {
  handleSelectNode?: () => void;
  handleDeselectNode?: () => void;
};

/**
 * Selects a measure the way a click on the canvas does, and fits the view to it. The
 * plugin of the selection only puts the node in its transformer when it is told by id:
 * the node does not show itself selected, and the panels do not hear of it, until the
 * node is told it is selected and the plugin announces the selection.
 */
export function selectMeasure(instance: Weave | null, id: string) {
  if (!instance) return;

  const selection =
    instance.getPlugin<WeaveNodesSelectionPlugin>("nodesSelection");
  const node = instance.getStage().findOne<SelectableNode>(`#${id}`);
  if (!selection || !node) return;

  selection.setSelectedNodes([node]);
  node.handleDeselectNode?.();
  node.handleSelectNode?.();
  selection.getTransformer().forceUpdate();
  selection.triggerSelectedNodesEvent();

  instance
    .getPlugin<WeaveStageZoomPlugin>("stageZoom")
    ?.fitToNodes([id], { smartZoom: false, overrideZoom: false });
}
