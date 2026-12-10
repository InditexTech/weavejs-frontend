// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { findFeatureByPath } from "./features";

export type UseCase = {
  id: string;
  title: string;
  summary: string;
  /** What of Weave.js it puts to work. */
  features: string[];
  /** Set when the use case exists; the ones without it are proposals. */
  path?: string;
};

export const USE_CASES: UseCase[] = [
  {
    id: "design-review",
    title: "Design review",
    summary:
      "Put images side by side, mark what to change and export the areas that are ready. It runs on its own, with no collaboration server: your work stays in this browser.",
    features: [
      "Images",
      "Masks",
      "Color tokens",
      "Image templates",
      "Undo/redo",
    ],
    path: "/use-cases/design-review",
  },
  {
    id: "ai-image-generation",
    title: "AI image generation",
    summary:
      "Describe an image, get a few options on the canvas, and keep the ones you like next to your own work.",
    features: ["AI assistant", "Images", "Frame", "Export"],
  },
  {
    id: "ai-storyboard",
    title: "AI storyboard",
    summary:
      "Turn a script into a row of frames, one scene each, then reorder, redraw and annotate them.",
    features: ["AI assistant", "Frame", "Images", "Text", "Sticky note"],
  },
  {
    id: "ai-moodboard",
    title: "AI moodboard",
    summary:
      "Gather references and generated images on one canvas, and let the assistant group them by look and feel.",
    features: ["AI assistant", "Images", "Group", "Sticky note", "Comments"],
  },
  {
    id: "ai-website-generation",
    title: "AI website generation",
    summary:
      "Describe a site and see its screens appear as frames on the canvas, ready to refine by hand, in the way of Google Stitch.",
    features: ["AI assistant", "Frame", "Text", "Images", "Export"],
  },
  {
    id: "flow-diagram",
    title: "Flow diagram",
    summary:
      "Boxes, arrows and labels that stay connected when you move them, for processes, architectures and user flows.",
    features: [
      "Shapes",
      "Lines and arrows",
      "Text",
      "Align and snap",
      "Undo and redo",
    ],
  },
];

/** The title of the use case that owns a path, when there is one. */
export const findUseCaseByPath = (path: string) =>
  USE_CASES.find(
    (u) => u.path && (path === u.path || path.startsWith(`${u.path}/`)),
  );

const PAGE_PATH = /^\/(use-cases|features)(\/[\w-]+)*\/?$|^\/rooms\/?$/;
/** A room of the showcase; the access link has its own sign-in. */
const ROOM_PATH = /^\/rooms\/(?!access-link\/?$)[\w-]+\/?$/;

/**
 * Where to go after signing in, from the `next` of the address. Only the pages
 * of the use cases, the features and the rooms count, so it cannot send anyone
 * to another site.
 */
export const safeNextPath = (next: unknown): string | undefined => {
  if (typeof next !== "string") return undefined;
  if (!ROOM_PATH.test(next) && !PAGE_PATH.test(next)) return undefined;
  return next;
};

/** The title of the page a person was going to, for the sign-in to name it. */
export const destinationTitle = (path: string) => {
  if (/^\/features\/?$/.test(path)) return "Features";
  if (/^\/use-cases\/?$/.test(path)) return "Use cases";
  if (/^\/rooms\/?$/.test(path)) return "Collaborate";
  if (ROOM_PATH.test(path)) return "this room";
  return findUseCaseByPath(path)?.title ?? findFeatureByPath(path)?.name;
};
