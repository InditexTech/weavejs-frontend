// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { SIDEBAR_ELEMENTS } from "@/lib/constants";

export type LeftTab =
  | "room"
  | "images"
  | "videos"
  | "frames"
  | "guides"
  | "templates"
  | "colors"
  | "comments"
  | "agent"
  | "measures";

type Panel = (typeof SIDEBAR_ELEMENTS)[keyof typeof SIDEBAR_ELEMENTS];

const PANEL_TAB: Partial<Record<Panel, LeftTab>> = {
  [SIDEBAR_ELEMENTS.images]: "images",
  [SIDEBAR_ELEMENTS.videos]: "videos",
  [SIDEBAR_ELEMENTS.frames]: "frames",
  [SIDEBAR_ELEMENTS.guides]: "guides",
  [SIDEBAR_ELEMENTS.templates]: "templates",
  [SIDEBAR_ELEMENTS.colorTokens]: "colors",
  [SIDEBAR_ELEMENTS.comments]: "comments",
  [SIDEBAR_ELEMENTS.aiChat]: "agent",
  [SIDEBAR_ELEMENTS.measures]: "measures",
};

/** Which tab of the strip a panel belongs to: the room is what is not one of the others. */
export function leftTabOf(panel: Panel | null | undefined): LeftTab {
  return (panel && PANEL_TAB[panel]) || "room";
}

/** What each tab is called, for its tooltip and for the header of its panel. */
export const LEFT_TAB_LABELS: Record<LeftTab, string> = {
  room: "Layers & Pages",
  images: "Images",
  videos: "Videos",
  frames: "Frames",
  guides: "Guides",
  templates: "Templates",
  colors: "Color Tokens",
  comments: "Comments",
  agent: "Agent",
  measures: "Measures",
};

/** The tabs in the order of the strip, with the panel each opens. */
export const LEFT_TABS: Record<
  LeftTab,
  { open: (last: Panel | null | undefined) => Panel }
> = {
  room: { open: () => SIDEBAR_ELEMENTS.nodeProperties },
  images: { open: () => SIDEBAR_ELEMENTS.images },
  videos: { open: () => SIDEBAR_ELEMENTS.videos },
  frames: { open: () => SIDEBAR_ELEMENTS.frames },
  guides: { open: () => SIDEBAR_ELEMENTS.guides },
  templates: { open: () => SIDEBAR_ELEMENTS.templates },
  colors: { open: () => SIDEBAR_ELEMENTS.colorTokens },
  comments: { open: () => SIDEBAR_ELEMENTS.comments },
  agent: { open: () => SIDEBAR_ELEMENTS.aiChat },
  measures: { open: () => SIDEBAR_ELEMENTS.measures },
};

export const LEFT_TAB_ORDER = Object.keys(LEFT_TABS) as LeftTab[];
