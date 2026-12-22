// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { differenceInDays, format, formatDistance, isValid } from "date-fns";

const UNKNOWN_DATE = "Unknown date";

/** What a comment can carry as a date: a Date, an ISO string, or nothing. */
type CommentDate = Date | string | null | undefined;

const parseDate = (value: CommentDate) => {
  if (value === null || value === undefined || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return isValid(date) ? date : null;
};

/** A relative time up to a week, an absolute date after it, and never a throw. */
export const formatCommentDate = (
  value: CommentDate,
  now: Date = new Date(),
) => {
  const date = parseDate(value);
  if (!date) return UNKNOWN_DATE;
  if (now.getTime() - date.getTime() < 45_000) return "just now";
  if (differenceInDays(now, date) > 7) return format(date, "MMM d, yyyy");
  return formatDistance(date, now, { addSuffix: true });
};

/** The full timestamp for a tooltip, or undefined when the date is not valid. */
export const commentDateTitle = (value: CommentDate) => {
  const date = parseDate(value);
  return date ? format(date, "yyyy-MM-dd'T'HH:mm:ssxxx") : undefined;
};
