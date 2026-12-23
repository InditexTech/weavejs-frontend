// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  LegalApiError,
  legalAcceptanceUrl,
  toStatus,
  type LegalPending,
  type LegalStatus,
} from "./legal-url";

/** Accepts the pending documents; answers with what is still pending. */
export const postLegalAcceptance = async (
  accepted: readonly LegalPending[],
): Promise<LegalStatus> => {
  const response = await fetch(legalAcceptanceUrl(), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accepted }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new LegalApiError(
      response.status,
      typeof body?.code === "string" ? body.code : undefined,
    );
  }
  return toStatus(await response.json());
};
