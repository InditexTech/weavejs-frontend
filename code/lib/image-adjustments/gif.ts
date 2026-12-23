// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

const results = new Map<string, Promise<boolean>>();

// nodes do not store the file type, and the server sends every image as a plain
// stream, so it is read from the first bytes of the file
const readsAsGif = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Image download ${response.status}`);
  const header = new Uint8Array(await response.arrayBuffer(), 0, 4);
  return new TextDecoder().decode(header) === "GIF8";
};

export const isGifImage = (url: string) => {
  let result = results.get(url);
  if (!result) {
    result = readsAsGif(url).catch(() => {
      results.delete(url);
      return false;
    });
    results.set(url, result);
  }

  return result;
};
