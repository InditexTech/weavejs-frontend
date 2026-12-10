// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

/** The showcase video that opens the app on a first visit. */
export const INTRO_VIDEO_URL = "/onboarding/intro.mp4";

/** The browser remembers that the intro was seen, so that it is shown once. */
export const INTRO_SEEN_KEY = "weavejs.intro-seen";

/** Asks the intro to play again, from anywhere in the app. */
export const INTRO_REPLAY_EVENT = "weave:replay-intro";

export const introSeen = () => {
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    // no storage: do not show it on every page load
    return true;
  }
};

export const markIntroSeen = () => {
  try {
    window.localStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    // nothing to keep it in: it is shown next time, which is harmless
  }
};

export const replayIntro = () =>
  window.dispatchEvent(new Event(INTRO_REPLAY_EVENT));
