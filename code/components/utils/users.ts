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

export const getInitials = (name?: string) => {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const isCommentOwner = (
  comment: { userId?: string; userMetadata?: { id?: string } } | undefined,
  userId: string | undefined,
) => {
  if (!comment || !userId) return false;
  return (comment.userId ?? comment.userMetadata?.id) === userId;
};
