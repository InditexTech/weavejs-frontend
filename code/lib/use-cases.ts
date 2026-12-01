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
    id: "standalone",
    title: "Standalone (offline)",
    summary:
      "An image-focused canvas that runs on its own, with no collaboration server: your work stays in this browser.",
    features: [
      "Images",
      "Masks",
      "Color tokens",
      "Image templates",
      "Undo/redo",
    ],
    path: "/use-cases/standalone",
  },
  {
    id: "design-review",
    title: "Design review",
    summary:
      "Put images and frames side by side, mark what to change and export the areas that are ready.",
    features: ["Images", "Frames", "Export areas", "Fit to page"],
  },
  {
    id: "ai-canvas",
    title: "AI canvas",
    summary:
      "Ask for what you want in a chat and watch it appear on the canvas, then keep editing it by hand.",
    features: ["AI assistant", "Shapes and text", "Images", "Undo/redo"],
  },
  {
    id: "presentation",
    title: "Presentation",
    summary:
      "Lay out a story on frames and move through them one at a time, on a canvas that has no edges.",
    features: ["Frames", "Zoom and pan", "Fit to page", "Real-time rooms"],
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
