// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif"];

export type PasteSource = {
  text?: string;
  files?: File[];
  items?: ClipboardItems;
};

export type PasteContent =
  | { kind: "text"; text: string }
  | { kind: "images"; files: File[] }
  | { kind: "none" };

/**
 * What an external paste carries. Keyboard paste brings `text` and `files`; menu paste
 * only `items`. Text wins over images, since an app that copies a picture often adds
 * text next to it.
 */
export async function readPasteContent(
  source: PasteSource,
): Promise<PasteContent> {
  const text = source.text?.trim();
  if (text) return { kind: "text", text };

  const files = (source.files ?? []).filter((file) =>
    IMAGE_TYPES.includes(file.type),
  );
  if (files.length > 0) return { kind: "images", files };

  const items = Array.from(source.items ?? []);

  for (const item of items) {
    if (item.types.includes("text/plain")) {
      const itemText = (await (await item.getType("text/plain")).text()).trim();
      if (itemText) return { kind: "text", text: itemText };
    }
  }

  const images: File[] = [];
  for (const item of items) {
    if (item.types.includes("text/plain")) continue;
    const type = IMAGE_TYPES.find((candidate) =>
      item.types.includes(candidate),
    );
    if (type) {
      const blob = await item.getType(type);
      images.push(new File([blob], "external.image", { type }));
    }
  }
  if (images.length > 0) return { kind: "images", files: images };

  return { kind: "none" };
}
