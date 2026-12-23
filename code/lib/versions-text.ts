// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export type VersionEntry = { name: string; version: string };

/** The versions as plain text, ready to paste into a report. */
export function versionsText(packages: VersionEntry[]) {
  return packages.map((pkg) => `${pkg.name} v${pkg.version}`).join("\n");
}
