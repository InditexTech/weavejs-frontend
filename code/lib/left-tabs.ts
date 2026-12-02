// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { SIDEBAR_ELEMENTS } from "@/lib/constants";

export type LeftTab =
  | "room"
  | "assets"
  | "frames"
  | "guides"
  | "templates"
  | "colors"
  | "comments"
  | "agent";

type Panel = (typeof SIDEBAR_ELEMENTS)[keyof typeof SIDEBAR_ELEMENTS];

/** What the assets hold: the images and the videos, to pick one of them. */
export const ASSET_PANELS: Panel[] = [
  SIDEBAR_ELEMENTS.images,
  SIDEBAR_ELEMENTS.videos,
];

const PANEL_TAB: Partial<Record<Panel, LeftTab>> = {
  [SIDEBAR_ELEMENTS.images]: "assets",
  [SIDEBAR_ELEMENTS.videos]: "assets",
  [SIDEBAR_ELEMENTS.frames]: "frames",
  [SIDEBAR_ELEMENTS.guides]: "guides",
  [SIDEBAR_ELEMENTS.templates]: "templates",
  [SIDEBAR_ELEMENTS.colorTokens]: "colors",
  [SIDEBAR_ELEMENTS.comments]: "comments",
  [SIDEBAR_ELEMENTS.aiChat]: "agent",
};

/** Which tab of the strip a panel belongs to: the room is what is not one of the others. */
export function leftTabOf(panel: Panel | null | undefined): LeftTab {
  return (panel && PANEL_TAB[panel]) || "room";
}

/** The tabs in the order of the strip, with the panel each opens. */
export const LEFT_TABS: Record<
  LeftTab,
  { open: (last: Panel | null | undefined) => Panel }
> = {
  room: { open: () => SIDEBAR_ELEMENTS.nodeProperties },
  // the image or the video that the user was in, or the images
  assets: {
    open: (last) =>
      last && ASSET_PANELS.includes(last) ? last : SIDEBAR_ELEMENTS.images,
  },
  frames: { open: () => SIDEBAR_ELEMENTS.frames },
  guides: { open: () => SIDEBAR_ELEMENTS.guides },
  templates: { open: () => SIDEBAR_ELEMENTS.templates },
  colors: { open: () => SIDEBAR_ELEMENTS.colorTokens },
  comments: { open: () => SIDEBAR_ELEMENTS.comments },
  agent: { open: () => SIDEBAR_ELEMENTS.aiChat },
};

export const LEFT_TAB_ORDER = Object.keys(LEFT_TABS) as LeftTab[];
