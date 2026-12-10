// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { FeatureIcon, FeatureTool } from "./types";

/** The two buttons almost every room starts its dock with. */
export const SELECT_TOOL: FeatureTool = {
  action: "selectionTool",
  label: "Select",
  key: "S",
  icon: "MousePointer2",
};

export const MOVE_TOOL: FeatureTool = {
  action: "moveTool",
  label: "Move the canvas",
  key: "M",
  icon: "Hand",
};

/** A button that runs the command of the room with the same `id`. */
export const commandTool = (
  id: string,
  label: string,
  icon: FeatureIcon,
  extra: Partial<Pick<FeatureTool, "requires" | "pick" | "key">> = {},
): FeatureTool => ({ action: "", id, command: id, label, icon, ...extra });
