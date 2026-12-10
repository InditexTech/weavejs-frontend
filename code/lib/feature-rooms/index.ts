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
};

export const hasFeatureRoom = (featureId: string) => featureId in ROOMS;

export const loadFeatureRoom = (featureId: string) => ROOMS[featureId]?.();

export type {
  FeatureContext,
  FeatureIcon,
  FeatureRoomDefinition,
  FeatureSeed,
  FeatureStep,
  FeatureTool,
} from "./types";
