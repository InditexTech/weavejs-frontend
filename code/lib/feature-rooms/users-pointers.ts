// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveEllipseNode,
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import {
  ANA,
  baseNodes,
  basePlugins,
  buildPrompt,
  ellipseSeed,
  peoplePlugins,
  rectSeed,
} from "./common";
import type { FeatureRoomDefinition } from "./types";

type Awareness = {
  userPointer?: { user: string };
  userSelection?: { user: string; nodes: string[] };
};

const states = (payload: unknown) =>
  Array.isArray(payload) ? (payload as Awareness[]) : [];

/** Pointers and selections: the cursor of each person, and what they have selected, live. */
export const USERS_POINTERS_ROOM: FeatureRoomDefinition = {
  id: "users-pointers",
  useCase: "Review a layout together",
  brief:
    "Everyone's pointer and selection are shown to everyone else, in their own color and with their name. Your canvas is at the left and Ana's at the right: what you do in one shows in the other.",
  steps: [
    {
      id: "my-pointer",
      title: "Move your pointer",
      hint: "Move it over your canvas: Ana's canvas draws it with your name.",
      event: "onAwarenessChange",
      from: "peer",
      matches: (payload) =>
        states(payload).some((state) => state.userPointer?.user === "visitor"),
    },
    {
      id: "my-selection",
      title: "Pick a shape",
      hint: "Click a shape in your canvas: Ana sees a box around it, in your color.",
      event: "onAwarenessChange",
      from: "peer",
      matches: (payload) =>
        states(payload).some(
          (state) =>
            state.userSelection?.user === "visitor" &&
            state.userSelection.nodes.length > 0,
        ),
    },
    {
      id: "her-pointer",
      title: "Watch Ana's pointer",
      hint: "The cursor with her name that moves over your canvas is hers.",
      event: "onAwarenessChange",
      matches: (payload) =>
        states(payload).some((state) => state.userPointer?.user === "ana"),
    },
    {
      id: "her-selection",
      title: "Watch Ana pick a shape",
      hint: "Wait a few seconds: she picks the shapes one by one, and you see her box.",
      event: "onAwarenessChange",
      matches: (payload) =>
        states(payload).some(
          (state) =>
            state.userSelection?.user === "ana" &&
            state.userSelection.nodes.length > 0,
        ),
    },
  ],
  peer: { user: ANA, bot: { pointer: true, selection: true } },
  seed: [
    rectSeed("card-a", 260, 220, 160, 110, "red"),
    ellipseSeed("card-b", 480, 240, 130, 130, "green"),
    rectSeed("card-c", 320, 400, 200, 90, "blue"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
  ],
  instance: {
    nodes: ["rectangle", "ellipse"],
    tools: ["selectionTool"],
    plugins: [
      "usersPointers",
      "usersSelection",
      "connectedUsers",
      "nodesSelection",
      "stageZoom",
      "stagePanning",
    ],
  },
  prompt: buildPrompt(
    "Pointers and selections",
    [
      "Store: this needs a store that is shared between people, such as WeaveStoreAzureWebPubsub or a websockets store, not the standalone one. The store carries each person's presence, and the plugins read it.",
      "Plugins: register WeaveUsersPointersPlugin and WeaveUsersSelectionPlugin, plus WeaveConnectedUsersPlugin (so people are announced), and WeaveNodesSelectionPlugin. Each takes { config: { getUser: () => user } }.",
      "WeaveUsersPointersPlugin also takes getUserBackgroundColor(user) and getUserForegroundColor(user), which give the color of a person's pointer and of the text of her name. WeaveUsersSelectionPlugin takes getUserColor(user) for the box around what she picked. Make the color from the name so it is the same on every screen.",
      "Nothing else is needed: the pointer of each person is sent as she moves and drawn on everyone else's canvas, and so is her selection.",
    ],
    "I can see the pointer and the selection of another person on my canvas, and she sees mine on hers",
  ),
  create: ({ user }) => ({
    nodes: [...baseNodes(), new WeaveRectangleNode(), new WeaveEllipseNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: [...basePlugins(), ...peoplePlugins(user)],
  }),
};
