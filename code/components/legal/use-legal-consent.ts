// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { getCurrentDocument, type LegalSlug } from "@/lib/legal-documents";

export const LEGAL_CONSENT_ERROR =
  "Accept the Terms and Conditions to continue.";

const ACCEPTED_SLUGS: LegalSlug[] = ["legal-notice", "privacy-policy"];

export function useLegalConsent() {
  const [accepted, setAcceptedState] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const checkboxRef = React.useRef<HTMLButtonElement>(null);

  const setAccepted = React.useCallback((value: boolean) => {
    setAcceptedState(value);
    if (value) setError(null);
  }, []);

  const guard = React.useCallback(
    <T>(action: () => T): T | undefined => {
      if (!accepted) {
        setError(LEGAL_CONSENT_ERROR);
        checkboxRef.current?.focus();
        return undefined;
      }
      return action();
    },
    [accepted],
  );

  const documents = React.useMemo(
    () =>
      ACCEPTED_SLUGS.map((slug) => ({
        slug,
        version: getCurrentDocument(slug).version,
      })),
    [],
  );

  return { accepted, setAccepted, error, guard, checkboxRef, documents };
}
