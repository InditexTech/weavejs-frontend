// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export type FeatureCategory =
  "draw" | "style" | "arrange" | "collaborate" | "share";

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
    id: "draw",
    title: "Draw",
    summary: "Put things on the canvas: shapes, lines, text, images and more.",
  },
  {
    id: "style",
    title: "Style",
    summary: "Change how what is on the canvas looks.",
  },
  {
    id: "arrange",
    title: "Arrange",
    summary: "Pick, move, align and organize what is on the canvas.",
  },
  {
    id: "collaborate",
    title: "Collaborate",
    summary: "Work on the same canvas with others, live.",
  },
  {
    id: "share",
    title: "Share",
    summary: "Take what you made out of the canvas.",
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
    "draw",
    "shapes",
    "Shapes",
    "Rectangles, ellipses, stars and regular polygons, with a fill and a border.",
  ),
  f(
    "draw",
    "lines",
    "Simple line",
    "A straight line between two points, with a color, a width and a tip at either end to make an arrow.",
  ),
  f(
    "draw",
    "drawing",
    "Brush",
    "Paint free lines with the brush, move them like any node, and erase them.",
  ),
  f("draw", "text", "Text", "Words on the canvas, edited in place."),
  f(
    "draw",
    "rich-text",
    "Rich text",
    "Bold, italic, lists and colors inside a single text node.",
  ),
  f(
    "draw",
    "images",
    "Images",
    "One picture or a whole set, moved and resized like any other node.",
  ),
  f(
    "draw",
    "image-cropping",
    "Image cropping",
    "Trim an image to the part you want, and change the crop again later.",
  ),
  f("draw", "video", "Video", "A video that plays on the canvas."),
  f("draw", "frame", "Frame", "A named area that holds other nodes."),
  f("draw", "sticky-note", "Sticky note", "A short note with a color."),
  f("draw", "measure", "Measure", "A ruler between two points."),
  f(
    "draw",
    "stage-drop-area",
    "Drop area",
    "Drop files on the canvas to add them.",
  ),
  f("arrange", "group", "Group", "Several nodes that move and scale as one."),
  f(
    "style",
    "appearance",
    "Appearance",
    "Change the fill, the border, the opacity and the corners of a node.",
  ),
  f(
    "arrange",
    "selection",
    "Selection",
    "Pick one node or many, and transform them.",
  ),
  f(
    "arrange",
    "pan",
    "Pan and move",
    "Drag the canvas around, with the mouse or the arrow keys.",
  ),
  f("arrange", "eraser", "Node Eraser", "Take nodes off the canvas."),
  f(
    "arrange",
    "align-snap",
    "Align and snap",
    "Line nodes up, with guides, and let them click into place near their neighbors.",
  ),
  f(
    "arrange",
    "zoom",
    "Zoom and fit",
    "Come closer or step back, and fit the canvas or a selection to the screen.",
  ),
  f(
    "arrange",
    "copy-paste-nodes",
    "Copy and paste",
    "Copy nodes and paste them, here or in another room.",
  ),
  f(
    "arrange",
    "context-menu",
    "Context menu",
    "Actions of the node under the cursor.",
  ),
  f(
    "arrange",
    "stage-grid",
    "Stage Grid",
    "A grid behind the canvas to measure against.",
  ),
  f(
    "arrange",
    "stage-resize",
    "Stage Resize",
    "The canvas follows the size of its window.",
  ),
  f(
    "arrange",
    "layering",
    "Layering",
    "Bring a node to the front, send it to the back, or move it one step.",
  ),
  f(
    "arrange",
    "lock-hide",
    "Lock and hide",
    "Lock a node so it cannot be moved, or hide it and show it again.",
  ),
  f(
    "arrange",
    "undo-redo",
    "Undo and redo",
    "Step back through what you did, and forward again.",
  ),
  f(
    "collaborate",
    "comment",
    "Comments",
    "Threads pinned to a place on the canvas, shown as they are written.",
  ),
  f(
    "collaborate",
    "connected-users",
    "Connected users",
    "Who is in the room and where each person is looking.",
  ),
  f(
    "collaborate",
    "users-pointers",
    "Pointers and selections",
    "The cursor of each person, and what they have selected, live.",
  ),
  f(
    "share",
    "export",
    "Export",
    "Save the selected nodes, or the whole canvas, as an image.",
  ),
];

export const findFeature = (id: string) => FEATURES.find((x) => x.id === id);

export const findFeatureByPath = (path: string) => {
  const match = /^\/features\/([\w-]+)\/?$/.exec(path);
  return match ? findFeature(match[1]) : undefined;
};
