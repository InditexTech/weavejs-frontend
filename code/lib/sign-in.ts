// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { toast } from "sonner";
import { authClient } from "@/lib/auth.client";
import type { LegalSlug } from "@/lib/legal-documents";

/**
 * The loader plays its whole way in (about 1.5s) before the page goes to the
 * provider, which takes the page, and the loader with it, away.
 */
export const SIGN_IN_LOADER_MS = 2000;

type Provider = "google" | "github";

/** A document the person accepted, at the version they were shown. */
export type AcceptedDocument = { slug: LegalSlug; version: string };

/** The codes with which the backend refuses a sign-in for its acceptance. */
const ACCEPTANCE_CODES = new Set([
  "LEGAL_ACCEPTANCE_MISSING",
  "LEGAL_ACCEPTANCE_INVALID",
  "LEGAL_DOCUMENT_UNKNOWN",
  "LEGAL_VERSION_NOT_CURRENT",
  "LEGAL_ID_TOKEN_NOT_SUPPORTED",
]);

export const ACCEPTANCE_NOT_SENT =
  "We couldn't send your acceptance of the Terms. Reload the page and try again.";
export const SIGN_IN_FAILED = "Could not sign you in. Try again.";

/** The provider was not asked: the backend answered with an error. */
export class SignInRejected extends Error {
  readonly code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.name = "SignInRejected";
    this.code = code;
  }
}

/**
 * Starts the sign-in with the documents the person accepted. Better Auth
 * returns an error instead of throwing it, so it is turned into one here.
 */
export async function startSocialSignIn({
  provider,
  callbackURL,
  accepted,
}: Readonly<{
  provider: Provider;
  callbackURL: string;
  accepted: readonly AcceptedDocument[];
}>) {
  const result = await authClient.signIn.social({
    provider,
    callbackURL,
    additionalData: { accepted: [...accepted] },
  });
  const error = result?.error;
  if (error) {
    const code = (error as { code?: string }).code;
    throw new SignInRejected(
      code && ACCEPTANCE_CODES.has(code) ? ACCEPTANCE_NOT_SENT : SIGN_IN_FAILED,
      code,
    );
  }
  return result;
}

/** Shows the message of a refused sign-in; anything else is the caller's to handle. */
export function reportSignInError(error: unknown): boolean {
  if (!(error instanceof SignInRejected)) return false;
  toast.error(error.message);
  return true;
}

/** Shows the loader, lets it finish its animation, and only then asks the provider. */
export async function signInWith(
  provider: Provider,
  callbackURL: string,
  setLoader: (on: boolean) => void,
  accepted: readonly AcceptedDocument[],
) {
  setLoader(true);
  await new Promise<void>((resolve) => setTimeout(resolve, SIGN_IN_LOADER_MS));
  try {
    await startSocialSignIn({ provider, callbackURL, accepted });
  } catch (error) {
    setLoader(false);
    if (!reportSignInError(error)) throw error;
  }
}
