// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { FeatureRoomDefinition } from "./types";

/**
 * The features that have a room. The rest are proposed: their page says so. Each one
 * is loaded when it is opened, so the Weave.js code of a feature is not in the others.
 */
const ROOMS: Record<string, () => Promise<FeatureRoomDefinition>> = {
  shapes: async () => (await import("./shapes")).SHAPES_ROOM,
  lines: async () => (await import("./lines")).LINES_ROOM,
  layering: async () => (await import("./layering")).LAYERING_ROOM,
  "lock-hide": async () => (await import("./lock-hide")).LOCK_HIDE_ROOM,
  "undo-redo": async () => (await import("./undo-redo")).UNDO_REDO_ROOM,
  group: async () => (await import("./group")).GROUP_ROOM,
  appearance: async () => (await import("./appearance")).APPEARANCE_ROOM,
  selection: async () => (await import("./selection")).SELECTION_ROOM,
  pan: async () => (await import("./pan")).PAN_ROOM,
  zoom: async () => (await import("./zoom")).ZOOM_ROOM,
  "stage-grid": async () => (await import("./grid")).GRID_ROOM,
  eraser: async () => (await import("./eraser")).ERASER_ROOM,
  "align-snap": async () => (await import("./align-snap")).ALIGN_SNAP_ROOM,
  "copy-paste-nodes": async () =>
    (await import("./copy-paste")).COPY_PASTE_ROOM,
  "context-menu": async () =>
    (await import("./context-menu")).CONTEXT_MENU_ROOM,
  export: async () => (await import("./export")).EXPORT_ROOM,
  drawing: async () => (await import("./drawing")).DRAWING_ROOM,
  text: async () => (await import("./text")).TEXT_ROOM,
  frame: async () => (await import("./frame")).FRAME_ROOM,
  measure: async () => (await import("./measure")).MEASURE_ROOM,
  images: async () => (await import("./images")).IMAGES_ROOM,
  "image-cropping": async () =>
    (await import("./image-cropping")).IMAGE_CROPPING_ROOM,
  "rich-text": async () => (await import("./rich-text")).RICH_TEXT_ROOM,
  video: async () => (await import("./video")).VIDEO_ROOM,
  comment: async () => (await import("./comments")).COMMENTS_ROOM,
  "sticky-note": async () => (await import("./sticky-note")).STICKY_NOTE_ROOM,
  "stage-drop-area": async () => (await import("./drop-area")).DROP_AREA_ROOM,
  "connected-users": async () =>
    (await import("./connected-users")).CONNECTED_USERS_ROOM,
  "users-pointers": async () =>
    (await import("./users-pointers")).USERS_POINTERS_ROOM,
  "stage-resize": async () => (await import("./resize")).RESIZE_ROOM,
};

export const hasFeatureRoom = (featureId: string) => featureId in ROOMS;

export const loadFeatureRoom = (featureId: string) => ROOMS[featureId]?.();

export type {
  FeatureContext,
  FeatureControl,
  FeatureIcon,
  FeatureRoomDefinition,
  FeatureSeed,
  FeatureStep,
  FeatureTool,
} from "./types";
