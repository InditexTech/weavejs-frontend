// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  LegalApiError,
  legalAcceptanceUrl,
  toStatus,
  type LegalStatus,
} from "./legal-url";

/** Which legal documents the signed-in user still has to accept. */
export const getLegalAcceptanceStatus = async (): Promise<LegalStatus> => {
  const response = await fetch(legalAcceptanceUrl("/status"), {
    credentials: "include",
  });
  if (!response.ok) throw new LegalApiError(response.status);
  return toStatus(await response.json());
};
