// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
  type StaticGuidesVisibility,
  type Weave,
  type WeaveNodesSnappingPlugin,
} from "@inditextech/weave-sdk";

type WithConfig = {
  config: { staticGuidesVisibility?: StaticGuidesVisibility };
};

/**
 * Shows the static guides (page area, frame edges and middles) all the time or
 * only while something is dragged. The library takes this when it is set up and
 * has no setter, so the config it reads on every render is written to.
 */
export function setStaticGuidesAlways(instance: Weave, always: boolean) {
  const plugin = instance.getPlugin<WeaveNodesSnappingPlugin>(
    WEAVE_NODES_SNAPPING_PLUGIN_KEY,
  );
  if (!plugin) return;

  const visibility: StaticGuidesVisibility = always
    ? "always"
    : "while-dragging";
  // the plugin keeps it for when it starts again, the guides manager draws with it
  (plugin as unknown as WithConfig).config.staticGuidesVisibility = visibility;

  const manager = plugin.getGuidesManager();
  if (!manager) return;
  (manager as unknown as WithConfig).config.staticGuidesVisibility = visibility;

  manager.hideAllCustomGuides();
  manager.renderAllVisibleCustomGuides();
}
