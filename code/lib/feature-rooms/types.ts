// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type {
  WeaveAction,
  WeaveNode,
  WeavePlugin,
} from "@inditextech/weave-sdk";

/** One thing to do in a feature room, and the event of Weave that says it was done. */
export type FeatureStep = {
  id: string;
  title: string;
  hint: string;
  /** The event the instance emits when the step is done. */
  event: string;
  /** Narrows the event, for the ones that say more than one thing. */
  matches?: (payload: unknown) => boolean;
  /** The `id` of the tool that has to be armed for the event to count, when two tools share an action. */
  tool?: string;
};

/** A button of the dock: the action it triggers and the key that triggers it. */
export type FeatureTool = {
  action: string;
  /** Tells apart two buttons of the same action; the action itself when missing. */
  id?: string;
  /** The props the action is given when the button arms it. */
  props?: Record<string, unknown>;
  label: string;
  /** Key of the hotkeys library, without modifiers. */
  key?: string;
  /** The name of the icon in `lucide-react`. */
  icon:
    | "MousePointer2"
    | "Hand"
    | "Square"
    | "Circle"
    | "Star"
    | "Hexagon"
    | "Minus"
    | "MoveUpRight";
};

/**
 * Everything a feature room is: what the visitor is asked to do, and the Weave.js
 * instance that it is done in. The room is one component that reads this.
 */
export type FeatureRoomDefinition = {
  id: string;
  /** The use case in a sentence. */
  useCase: string;
  /** Why this feature, in two lines. */
  brief: string;
  steps: FeatureStep[];
  tools: FeatureTool[];
  /** What the instance registers, listed so the visitor sees it is only what the feature needs. */
  instance: { nodes: string[]; tools: string[]; plugins: string[] };
  /** A prompt for an AI coding assistant that adds the feature to the visitor's own project. */
  prompt: string;
  /** The nodes, the actions and the plugins of the instance. */
  create: () => {
    nodes: WeaveNode[];
    actions: WeaveAction[];
    plugins: WeavePlugin[];
  };
};
