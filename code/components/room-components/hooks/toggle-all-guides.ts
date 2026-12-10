// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Weave, WeaveNodesSnappingPlugin } from "@inditextech/weave-sdk";

// Static guides (export area, frame edges) have no entry in the custom guides
// map, so the container list must also come from the main layer and frames.
export const toggleAllGuides = (
  instance: Weave,
  manager: ReturnType<WeaveNodesSnappingPlugin["getGuidesManager"]>,
) => {
  const containerIds = new Set<string>(
    Object.keys(manager.getAllCustomGuides()),
  );
  const mainLayerId = instance.getMainLayer()?.id();
  if (mainLayerId) containerIds.add(mainLayerId);
  instance
    .getStage()
    .find(
      (node: { getAttrs: () => { nodeType?: string } }) =>
        node.getAttrs().nodeType === "frame",
    )
    .forEach((frame) => containerIds.add(frame.id()));

  const visibility = manager.getAllCustomGuidesVisible();
  const anyVisible = Object.values(visibility).some(Boolean);
  for (const containerId of containerIds) {
    if (Boolean(visibility[containerId]) === anyVisible) {
      manager.toggleCustomGuides(containerId);
    }
  }
};
