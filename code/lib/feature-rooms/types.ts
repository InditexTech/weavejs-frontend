// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type {
  Weave,
  WeaveAction,
  WeaveNode,
  WeavePlugin,
} from "@inditextech/weave-sdk";
import type {
  WeaveElementInstance,
  WeaveStateElement,
  WeaveUser,
} from "@inditextech/weave-types";

/** What a command of the dock works with: the instance, and what is selected on it. */
export type FeatureContext = {
  instance: Weave;
  selected: { instance: WeaveElementInstance; node?: WeaveStateElement }[];
  /** The file the visitor chose, for the buttons that ask for one. */
  file?: File;
  /** What a control of the dock (a picker or a slider) was set to. */
  value?: unknown;
  /** The other person of a room that has one: whether she is there, and the way to let her in or out. */
  peer?: { present: boolean; join: () => void; leave: () => void };
};

/** The other person in a room of a feature that is about people: a simulated one, in a canvas of her own. */
export type FeaturePeer = {
  user: WeaveUser;
  /** What she does when nobody else is using her canvas. */
  bot: { pointer?: boolean; selection?: boolean };
};

/** A node the scene starts with: its type, and the props that differ from the defaults of the type. */
export type FeatureSeed = {
  id: string;
  type: string;
  props: Record<string, unknown>;
};

/** One thing to do in a feature room, and the event of Weave that says it was done. */
export type FeatureStep = {
  id: string;
  title: string;
  hint: string;
  /** The event the instance emits when the step is done. */
  event?: string;
  /** Narrows the event, for the ones that say more than one thing. */
  matches?: (payload: unknown) => boolean;
  /** The `id` of the tool that has to be armed for the event to count, when two tools share an action. */
  tool?: string;
  /** Whose instance says it: the visitor's, or the other person's. */
  from?: "you" | "peer";
  /** Done when the visitor chooses a pen on the pen bar. */
  pen?: boolean;
  /** The `id` of the command of the dock that does this step, when it is not an event of the instance. */
  command?: string | string[];
};

export type FeatureIcon =
  | "MousePointer2"
  | "Hand"
  | "Square"
  | "Circle"
  | "Star"
  | "Hexagon"
  | "Minus"
  | "MoveUpRight"
  | "Type"
  | "StickyNote"
  | "Frame"
  | "Ruler"
  | "Brush"
  | "Eraser"
  | "Group"
  | "Ungroup"
  | "Lock"
  | "LockOpen"
  | "EyeOff"
  | "Eye"
  | "Undo2"
  | "Redo2"
  | "BringToFront"
  | "SendToBack"
  | "ArrowUp"
  | "ArrowDown"
  | "Copy"
  | "ClipboardPaste"
  | "Palette"
  | "Download"
  | "ZoomIn"
  | "ZoomOut"
  | "Maximize"
  | "Layers"
  | "Trash2"
  | "AlignHorizontalJustifyCenter"
  | "Sparkles"
  | "UserPlus"
  | "UserMinus"
  | "Users"
  | "Upload"
  | "PaintBucket"
  | "Grid3x3"
  | "CircleDot"
  | "Contrast"
  | "SquareRoundCorner"
  | "SquareDashed"
  | "FileDown"
  | "Image"
  | "Video"
  | "Magnet"
  | "AlignStartVertical"
  | "AlignCenterVertical"
  | "AlignEndVertical"
  | "AlignStartHorizontal"
  | "AlignCenterHorizontal"
  | "AlignEndHorizontal"
  | "Pencil"
  | "Move"
  | "Crosshair"
  | "MessageSquare"
  | "Scissors"
  | "Clipboard"
  | "Bold"
  | "Italic"
  | "Underline"
  | "List"
  | "Crop"
  | "RotateCcw"
  | "Check"
  | "X";

/** A button of the dock that opens a small panel to set one prop of the selection, instead of cycling through values. */
export type FeatureControl =
  | {
      kind: "color";
      prop: string;
      swatches: string[];
      /** Reads the current value when it is not a prop of the node: the color of the selected words, for one. */
      read?: (
        context: Pick<FeatureContext, "instance" | "selected">,
      ) => unknown;
    }
  | {
      kind: "choice";
      prop: string;
      /** What each option looks like: a line of that thickness, or a corner of that radius. */
      preview: "line" | "corner";
      fallback: number;
      options: { label: string; value: number }[];
    }
  | {
      kind: "tip";
      prop: string;
      /** Which end of a line the tip is for. */
      end: "Start" | "End";
    }
  | {
      kind: "slider";
      prop: string;
      min: number;
      max: number;
      step: number;
      fallback: number;
      /** The value as the visitor reads it, e.g. 0.5 as "50%". */
      unit: "percent";
    };

/** A button of the dock: the action it triggers and the key that triggers it. */
export type FeatureTool = {
  /** The action the button triggers; a command has none. */
  action: string;
  /** Tells apart two buttons of the same action; the action itself when missing. */
  id?: string;
  /** The props the action is given when the button arms it. */
  props?: Record<string, unknown>;
  /** What the action is triggered with: the size of a frame, for one. */
  params?: unknown;
  label: string;
  /** Key of the hotkeys library, without modifiers. */
  key?: string;
  /** The name of the icon in `lucide-react`. */
  icon: FeatureIcon;
  /** Runs this instead of an action, when the button does something to what is on the canvas. */
  command?: string;
  /** Opens a panel for one prop; its command gets the chosen value. */
  control?: FeatureControl;
  /** The button opens the file chooser of the browser, and its command gets the file that is chosen. */
  pick?: { accept: string };
  /** What has to be selected for a command to be available. */
  requires?: "selection" | "selection-many" | "undo" | "redo";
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
  /** The room is about people: it has a second canvas, for a person that is simulated. */
  peer?: FeaturePeer;
  /** The nodes the scene starts with, when it does not start empty. */
  seed?: FeatureSeed[];
  /** The text of the feature needs fonts: they are loaded only then. */
  fonts?: boolean;
  /** What the buttons of the dock that are commands do, by their `id`. */
  commands?: Record<string, (context: FeatureContext) => void | Promise<void>>;
  /** Wiring the room needs once its instance is running; what it returns is called when the instance is gone. */
  onInstance?: (instance: Weave) => void | (() => void);
  /** What to do with a file that is dropped on the canvas, when the room takes drops. */
  onDrop?: (context: FeatureContext, event: DragEvent) => void | Promise<void>;
  /** The entries of the menu that opens when a node is right-clicked: each runs a command of the room. */
  contextMenu?: { label: string; command: string }[];
  tools: FeatureTool[];
  /** Shows the pen bar (pens, size, colour) while the brush or the stroke eraser is active. */
  penBar?: boolean;
  /** Shows the text formatting bar at the top-center of the canvas. */
  textBar?: boolean;
  /** Shows a bar at the top with the controls of the dock, and what the selection has now. */
  inspector?: boolean;
  /** Shows the panel to set the base distance of the measures, at the top-left of the canvas. */
  baseDistance?: boolean;
  /** Shows a list of the nodes with a lock and an eye each, to reach the ones that cannot be picked. */
  layers?: boolean;
  /** What the instance registers, listed so the visitor sees it is only what the feature needs. */
  instance: { nodes: string[]; tools: string[]; plugins: string[] };
  /** A prompt for an AI coding assistant that adds the feature to the visitor's own project. */
  prompt: string;
  /** The nodes, the actions and the plugins of the instance. */
  create: (context: { user: WeaveUser }) => {
    nodes: WeaveNode[];
    actions: WeaveAction[];
    plugins: WeavePlugin[];
  };
};
