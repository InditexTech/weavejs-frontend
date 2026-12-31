// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";

const route = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: route.pathname }),
}));

import { INTRO_SEEN_KEY, replayIntro } from "@/lib/intro-video";
import { IntroVideo } from "./intro-video";

const dialog = () => screen.queryByRole("dialog", { hidden: true });

describe("IntroVideo", () => {
  beforeEach(() => {
    window.localStorage.clear();
    route.pathname = "/";
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  });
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

  describe("on a reading page", () => {
    it.each([
      "/cookies-policy",
      "/legal-notice/1.0",
      "/privacy-policy",
      "/help",
    ])("does not open on a first visit to %s", (path) => {
      route.pathname = path;
      render(<IntroVideo />);
      expect(dialog()).toBeNull();
    });

    it("still plays when it is asked to", () => {
      route.pathname = "/cookies-policy";
      render(<IntroVideo />);
      act(() => replayIntro());
      expect(dialog()).not.toBeNull();
    });
  });

  describe("when a reading page opens while it is on", () => {
    it("closes it, and it is not marked as seen", () => {
      const view = render(<IntroVideo />);
      expect(dialog()).not.toBeNull();
      route.pathname = "/cookies-policy";
      view.rerender(<IntroVideo />);
      expect(dialog()?.getAttribute("data-phase")).toBe("leaving");
      expect(window.localStorage.getItem(INTRO_SEEN_KEY)).toBeNull();
    });

    it("keeps a replay that was asked for", () => {
      route.pathname = "/cookies-policy";
      const view = render(<IntroVideo />);
      act(() => replayIntro());
      route.pathname = "/help";
      view.rerender(<IntroVideo />);
      expect(dialog()?.getAttribute("data-phase")).toBe("loading");
    });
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
