// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

export type ErrorInfo = {
  title: string;
  description: string;
  action: string;
  href: string;
  // a new try only helps when the failure can pass: not when there was nothing to open
  canRetry: boolean;
};

const BACK_HOME = { action: "Back to home", href: "/", canRetry: true };

const COMMON_ERRORS: Record<string, ErrorInfo> = {
  "room-required-parameters": {
    title: "No room to open",
    description:
      "This link doesn't point to a room. Go home to open or create one, or use the full link you were sent.",
    ...BACK_HOME,
    canRetry: false,
  },
  "room-failed-connection": {
    title: "Couldn't connect to the room",
    description:
      "The connection to the room failed. Check your internet connection and try again.",
    ...BACK_HOME,
  },
  "room-connection-url": {
    title: "Couldn't connect to the room",
    description:
      "We couldn't get the address needed to join this room. Try again in a moment. If it keeps failing, contact the support team.",
    ...BACK_HOME,
  },
};

const UNKNOWN: ErrorInfo = {
  title: "Something went wrong",
  description:
    "An unexpected error stopped this page. Try again, or go home. If it keeps happening, contact the support team.",
  ...BACK_HOME,
};

export const getError = (errorCode: string): ErrorInfo =>
  COMMON_ERRORS[errorCode] ?? UNKNOWN;
