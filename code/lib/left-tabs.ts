// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { SIDEBAR_ELEMENTS } from "@/lib/constants";

export type LeftTab = "file" | "assets" | "comments" | "agent";

type Panel = (typeof SIDEBAR_ELEMENTS)[keyof typeof SIDEBAR_ELEMENTS];

const LIBRARIES: Panel[] = [
  SIDEBAR_ELEMENTS.images,
  SIDEBAR_ELEMENTS.videos,
  SIDEBAR_ELEMENTS.frames,
  SIDEBAR_ELEMENTS.templates,
  SIDEBAR_ELEMENTS.colorTokens,
  SIDEBAR_ELEMENTS.guides,
];

/** Which tab of the strip a panel belongs to: the file is what is not a library, the comments or the chat. */
export function leftTabOf(panel: Panel | null | undefined): LeftTab {
  if (panel === SIDEBAR_ELEMENTS.comments) return "comments";
  if (panel === SIDEBAR_ELEMENTS.aiChat) return "agent";
  if (panel && LIBRARIES.includes(panel)) return "assets";
  return "file";
}

/** What a tab opens: the library the user was in if it is one, or the first. */
export const LEFT_TABS: Record<
  LeftTab,
  { open: (last: Panel | null | undefined) => Panel }
> = {
  file: { open: () => SIDEBAR_ELEMENTS.nodeProperties },
  assets: {
    open: (last) =>
      last && LIBRARIES.includes(last) ? last : SIDEBAR_ELEMENTS.images,
  },
  comments: { open: () => SIDEBAR_ELEMENTS.comments },
  agent: { open: () => SIDEBAR_ELEMENTS.aiChat },
};
