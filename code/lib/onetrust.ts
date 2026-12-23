// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

const ONETRUST_DOMAIN_IDS: Readonly<Record<string, string>> = {
  dev: "01a212a5-64d4-7234-8198-fe3033eae3b4",
  pro: "01a20d38-4629-711e-afd3-95befbf4127e",
};

export type OneTrustConfig = {
  domainId: string;
  autoBlockSrc: string;
  sdkStubSrc: string;
};

export function getOneTrustConfig(env: unknown): OneTrustConfig | undefined {
  if (typeof env !== "string") return undefined;
  if (!Object.prototype.hasOwnProperty.call(ONETRUST_DOMAIN_IDS, env)) {
    return undefined;
  }
  const domainId = ONETRUST_DOMAIN_IDS[env];
  return {
    domainId,
    autoBlockSrc: `https://cdn.cookielaw.org/consent/${domainId}/OtAutoBlock.js`,
    sdkStubSrc: "https://cdn.cookielaw.org/scripttemplates/otSDKStub.js",
  };
}

export function getAppEnv(): string | undefined {
  return import.meta.env.VITE_APP_ENV;
}

export function openCookieSettings(): void {
  (
    window as Window & { OneTrust?: { ToggleInfoDisplay?: () => void } }
  ).OneTrust?.ToggleInfoDisplay?.();
}

const FUNCTIONAL_GROUP = "C0003";

/**
 * Whether preferences may be kept in the browser (functional category).
 * Without a OneTrust tenant there is no banner, so nothing to wait for.
 */
export function hasFunctionalConsent(): boolean {
  if (typeof window === "undefined") return false;
  if (!getOneTrustConfig(getAppEnv())) return true;
  const groups = (window as Window & { OnetrustActiveGroups?: string })
    .OnetrustActiveGroups;
  return typeof groups === "string" && groups.includes(FUNCTIONAL_GROUP);
}

/** Reads a remembered preference; null without consent. */
export function readPreference(key: string): string | null {
  if (!hasFunctionalConsent()) return null;
  try {
    return globalThis.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** Remembers a preference only with consent; otherwise forgets it. */
export function savePreference(key: string, value: string): void {
  try {
    if (hasFunctionalConsent()) globalThis.localStorage?.setItem(key, value);
    else globalThis.localStorage?.removeItem(key);
  } catch {
    // Not remembering the choice is fine.
  }
}

/** Fills the cookie declaration (#ot-sdk-cookie-policy) when the page was reached by client navigation. */
export function renderCookieDeclaration(): void {
  (
    window as Window & {
      OneTrust?: { initializeCookiePolicyHtml?: () => void };
    }
  ).OneTrust?.initializeCookiePolicyHtml?.();
}
