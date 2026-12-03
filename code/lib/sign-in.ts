// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { authClient } from "@/lib/auth.client";

/**
 * The loader plays its whole way in (about 1.5s) before the page goes to the
 * provider, which takes the page, and the loader with it, away.
 */
export const SIGN_IN_LOADER_MS = 2000;

type Provider = "google" | "github";

/** Shows the loader, lets it finish its animation, and only then asks the provider. */
export async function signInWith(
  provider: Provider,
  callbackURL: string,
  setLoader: (on: boolean) => void,
) {
  setLoader(true);
  await new Promise<void>((resolve) => setTimeout(resolve, SIGN_IN_LOADER_MS));
  try {
    await authClient.signIn.social({ provider, callbackURL });
  } catch (error) {
    setLoader(false);
    throw error;
  }
}
