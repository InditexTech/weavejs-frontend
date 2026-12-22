// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/** "1 reply", "3 replies", "1,284 replies". */
export const repliesLabel = (count: number) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? "reply" : "replies"}`;

/** What a delete takes with it, so nobody is surprised by the replies. */
export const deleteQuestion = (
  noun: "comment" | "reply",
  repliesCount: number,
) => {
  if (noun === "comment" && repliesCount > 0) {
    return `Delete this comment and its ${repliesLabel(repliesCount)}?`;
  }

  return `Delete this ${noun}?`;
};
