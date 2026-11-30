// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export type FeatureCategory = "nodes" | "tools" | "plugins";

export type Feature = {
  id: string;
  name: string;
  category: FeatureCategory;
  summary: string;
};

export const FEATURE_CATEGORIES: {
  id: FeatureCategory;
  title: string;
  summary: string;
}[] = [
  {
    id: "nodes",
    title: "Nodes",
    summary: "The things you put on the canvas.",
  },
  {
    id: "tools",
    title: "Tools",
    summary: "What you use to create, move, measure and export them.",
  },
  {
    id: "plugins",
    title: "Plugins",
    summary: "What the canvas does around them, alone and with others.",
  },
];

const f = (
  category: FeatureCategory,
  id: string,
  name: string,
  summary: string,
): Feature => ({ id, name, category, summary });

/** Everything Weave.js brings, each one a demo that is proposed, not built. */
export const FEATURES: Feature[] = [
  f(
    "nodes",
    "shapes",
    "Shapes",
    "Rectangles, ellipses, stars and regular polygons, with a fill and a border.",
  ),
  f("nodes", "polygon", "Polygon", "A shape drawn point by point."),
  f(
    "nodes",
    "lines",
    "Lines and arrows",
    "Straight lines between two points, with or without a head.",
  ),
  f(
    "nodes",
    "drawing",
    "Pen and brush",
    "Draw free lines with the pen, or paint them with the brush, and erase a stroke part by part.",
  ),
  f("nodes", "text", "Text", "Words on the canvas, edited in place."),
  f(
    "nodes",
    "images",
    "Images",
    "One picture or a whole set, moved and resized like any other node.",
  ),
  f("nodes", "video", "Video", "A video that plays on the canvas."),
  f("nodes", "frame", "Frame", "A named area that holds other nodes."),
  f("nodes", "group", "Group", "Several nodes that move and scale as one."),
  f("nodes", "sticky-note", "Sticky note", "A short note with a color."),
  f(
    "nodes",
    "comment",
    "Comments",
    "Threads pinned to a place on the canvas, shown as they are written.",
  ),
  f(
    "nodes",
    "connector",
    "Connector",
    "A link that stays attached to the nodes at its ends.",
  ),
  f("nodes", "measure", "Measure", "A ruler between two points."),
  f(
    "tools",
    "selection",
    "Selection",
    "Pick one node or many, and transform them.",
  ),
  f(
    "tools",
    "pan",
    "Pan and move",
    "Drag the canvas around, with the mouse or the arrow keys.",
  ),
  f("tools", "eraser", "Eraser", "Take nodes off the canvas."),
  f(
    "tools",
    "align-snap",
    "Align and snap",
    "Line nodes up, with guides, and let them click into place near their neighbors.",
  ),
  f(
    "tools",
    "export",
    "Export",
    "Save the selected nodes, or the whole canvas, as an image.",
  ),
  f(
    "tools",
    "zoom",
    "Zoom and fit",
    "Come closer or step back, and fit the canvas or a selection to the screen.",
  ),
  f(
    "plugins",
    "copy-paste-nodes",
    "Copy and paste",
    "Copy nodes and paste them, here or in another room.",
  ),
  f(
    "plugins",
    "context-menu",
    "Context menu",
    "Actions of the node under the cursor.",
  ),
  f(
    "plugins",
    "stage-grid",
    "Grid",
    "A grid behind the canvas to measure against.",
  ),
  f("plugins", "stage-minimap", "Minimap", "A small map of the whole canvas."),
  f(
    "plugins",
    "stage-resize",
    "Resize",
    "The canvas follows the size of its window.",
  ),
  f(
    "plugins",
    "stage-drop-area",
    "Drop area",
    "Drop files on the canvas to add them.",
  ),
  f(
    "plugins",
    "connected-users",
    "Connected users",
    "Who is in the room and where each person is looking.",
  ),
  f(
    "plugins",
    "users-pointers",
    "Pointers and selections",
    "The cursor of each person, and what they have selected, live.",
  ),
];

export const findFeature = (id: string) => FEATURES.find((x) => x.id === id);

export const findFeatureByPath = (path: string) => {
  const match = /^\/features\/([\w-]+)\/?$/.exec(path);
  return match ? findFeature(match[1]) : undefined;
};
