// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export const stringToColor = (str: string) => {
  let hash = 0;
  str.split("").forEach((char) => {
    hash = char.charCodeAt(0) + ((hash << 5) - hash);
  });
  let colour = "#";
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    colour += value.toString(16).padStart(2, "0");
  }
  return colour;
};

export const getUserShort = (userName: string) => {
  const firstLetter = userName.slice(0, 1);
  const lastLetter = userName.slice(-1);
  return `${firstLetter}${lastLetter}`;
};

const NAME_SUFFIX = /^(jr|sr|ii|iii|iv|v)\.?$/i;
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;

const firstGraphemes = (text: string, count: number) => {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return Array.from(segmenter.segment(text), (part) => part.segment)
    .slice(0, count)
    .join("");
};

export const getInitials = (name?: string) => {
  const parts = (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((part, index) => index === 0 || !NAME_SUFFIX.test(part));
  if (parts.length === 0) return "?";
  if (parts.length === 1) {
    const only = parts[0];
    return firstGraphemes(only, CJK.test(only) ? 1 : 2).toUpperCase();
  }
  return (
    firstGraphemes(parts[0], 1) + firstGraphemes(parts[parts.length - 1], 1)
  ).toUpperCase();
};

/** The name to show for an author: a missing or blank name is "Unknown user". */
export const getDisplayName = (user?: { name?: string }) =>
  user?.name?.trim() || "Unknown user";

export const isCommentOwner = (
  comment: { userId?: string; userMetadata?: { id?: string } } | undefined,
  userId: string | undefined,
) => {
  if (!comment || !userId) return false;
  return (comment.userId ?? comment.userMetadata?.id) === userId;
};
