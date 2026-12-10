// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WeaveMoveToolAction,
  WeaveRectangleNode,
  WeaveSelectionToolAction,
} from "@inditextech/weave-sdk";
import {
  ANA,
  baseNodes,
  basePlugins,
  buildPrompt,
  peoplePlugins,
  rectSeed,
} from "./common";
import type { FeatureRoomDefinition } from "./types";

/** Connected users: who is in the room. */
export const CONNECTED_USERS_ROOM: FeatureRoomDefinition = {
  id: "connected-users",
  useCase: "Know who you are working with",
  brief:
    "Every canvas of a room knows who else is in it. Each canvas below is a person: yours at the left, Ana's at the right. Send Ana away and let her back, and watch both lists follow.",
  steps: [
    {
      id: "leave",
      title: "Send Ana away",
      hint: "Use the minus person of the dock. Her canvas goes, and so does her badge in yours.",
      command: "leave",
    },
    {
      id: "join",
      title: "Let her back in",
      hint: "Use the plus person. She gets the canvas as it is now.",
      command: "join",
    },
  ],
  peer: { user: ANA, bot: {} },
  seed: [
    rectSeed("note-a", 260, 220, 160, 110, "yellow"),
    rectSeed("note-b", 480, 300, 160, 110, "blue"),
  ],
  tools: [
    {
      action: "selectionTool",
      label: "Select",
      key: "S",
      icon: "MousePointer2",
    },
    { action: "moveTool", label: "Move the canvas", key: "M", icon: "Hand" },
    {
      action: "",
      id: "leave",
      command: "leave",
      label: "Send Ana away",
      icon: "UserMinus",
    },
    {
      action: "",
      id: "join",
      command: "join",
      label: "Let Ana in",
      icon: "UserPlus",
    },
  ],
  commands: {
    leave: ({ peer }) => peer?.leave(),
    join: ({ peer }) => peer?.join(),
  },
  instance: {
    nodes: ["rectangle"],
    tools: ["selectionTool"],
    plugins: ["connectedUsers", "stageZoom", "stagePanning", "nodesSelection"],
  },
  prompt: buildPrompt(
    "Connected users",
    [
      "Store: this needs a store that is shared between people, such as WeaveStoreAzureWebPubsub or a websockets store, not the standalone one. Each person has a user object ({ id, name }) that the store is given in getUser.",
      "Plugin: register WeaveConnectedUsersPlugin with { config: { getUser: () => user } }. It announces the user to the room, and tells the app who is there.",
      "Listen to onConnectedUsersChange on the instance: its payload is an object, by id, of the other people that are connected. Draw a round badge for yourself and one for each of them, with the initial and a color made from the name, and update the badges when the event fires again.",
    ],
    "I can see a badge for each person in the room, and badges appear and disappear when people join and leave",
  ),
  create: ({ user }) => ({
    nodes: [...baseNodes(), new WeaveRectangleNode()],
    actions: [new WeaveMoveToolAction(), new WeaveSelectionToolAction()],
    plugins: [...basePlugins(), ...peoplePlugins(user)],
  }),
};
