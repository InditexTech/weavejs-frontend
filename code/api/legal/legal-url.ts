// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { LegalSlug } from "@/lib/legal-document-parse";

/** A document that has to be accepted, at the version the backend asks for. */
export type LegalPending = { slug: LegalSlug; version: string };

export type LegalStatus = { upToDate: boolean; pending: LegalPending[] };

/** The legal endpoints sit next to the auth ones, not under the API. */
export const legalAcceptanceUrl = (suffix = "") =>
  `${import.meta.env.VITE_APP_HOST}/weavebff/api/legal/acceptance${suffix}`;

/** The backend refused the request; `code` is its own, when it sent one. */
export class LegalApiError extends Error {
  readonly status: number;
  readonly code?: string;
  constructor(status: number, code?: string) {
    super(`The legal acceptance request failed (${status})`);
    this.name = "LegalApiError";
    this.status = status;
    this.code = code;
  }
}

/** Keeps only what is a pending document, so nothing else gets into the state. */
export const toPending = (value: unknown): LegalPending[] => {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const { slug, version } = (entry ?? {}) as Record<string, unknown>;
    return (slug === "legal-notice" || slug === "privacy-policy") &&
      typeof version === "string"
      ? [{ slug, version } as LegalPending]
      : [];
  });
};

export const toStatus = (body: unknown): LegalStatus => {
  const pending = toPending((body as { pending?: unknown } | null)?.pending);
  return { upToDate: pending.length === 0, pending };
};
