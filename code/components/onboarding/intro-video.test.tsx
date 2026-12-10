// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { INTRO_SEEN_KEY, replayIntro } from "@/lib/intro-video";
import { IntroVideo } from "./intro-video";

const dialog = () => screen.queryByRole("dialog", { hidden: true });

describe("IntroVideo", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it("opens on a first visit", () => {
    render(<IntroVideo />);
    expect(dialog()).not.toBeNull();
  });

  it("is not shown again once it has been seen", () => {
    window.localStorage.setItem(INTRO_SEEN_KEY, "1");
    render(<IntroVideo />);
    expect(dialog()).toBeNull();
  });

  it("plays again when it is asked to", () => {
    window.localStorage.setItem(INTRO_SEEN_KEY, "1");
    render(<IntroVideo />);
    act(() => replayIntro());
    expect(dialog()).not.toBeNull();
  });

  describe("while the coming soon page is on", () => {
    beforeEach(() => vi.stubEnv("VITE_COMING_SOON", "true"));
    afterEach(() => vi.unstubAllEnvs());

    it("is not shown on a first visit", () => {
      render(<IntroVideo />);
      expect(dialog()).toBeNull();
    });

    it("does not play when it is asked to", () => {
      render(<IntroVideo />);
      act(() => replayIntro());
      expect(dialog()).toBeNull();
    });
  });
});
