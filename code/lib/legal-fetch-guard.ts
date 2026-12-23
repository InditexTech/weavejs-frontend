// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { toPending } from "@/api/legal/legal-url";
import { useLegalStatus } from "@/store/legal-status";

export const LEGAL_REACCEPTANCE_REQUIRED = "LEGAL_REACCEPTANCE_REQUIRED";

let installed = false;

const urlOf = (input: RequestInfo | URL) => {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
};

/**
 * Watches the answers of the backend, and when one says that a legal document
 * has to be accepted, puts what is pending in the state, so the review shows.
 * It only reads a copy of the answer: the code that made the request gets the
 * same response as without it.
 */
export function installLegalFetchGuard() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const original = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const response = await original(input, init);
    if (response.status === 403 && urlOf(input).includes("/weavebff/")) {
      response
        .clone()
        .json()
        .then((body) => {
          if (body?.code !== LEGAL_REACCEPTANCE_REQUIRED) return;
          useLegalStatus.getState().setPending(toPending(body.pending));
        })
        .catch(() => undefined);
    }
    return response;
  };
}
