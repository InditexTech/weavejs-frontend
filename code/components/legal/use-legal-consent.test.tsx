// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { LEGAL_CONSENT_ERROR, useLegalConsent } from "./use-legal-consent";

afterEach(cleanup);

describe("useLegalConsent", () => {
  it("starts unchecked without an error", () => {
    const { result } = renderHook(() => useLegalConsent());
    expect(result.current.accepted).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("blocks the action, sets the error and focuses the checkbox when unchecked", () => {
    const { result } = renderHook(() => useLegalConsent());
    const button = document.createElement("button");
    document.body.appendChild(button);
    (
      result.current.checkboxRef as React.MutableRefObject<HTMLButtonElement>
    ).current = button;
    const action = vi.fn();

    act(() => {
      result.current.guard(action);
    });

    expect(action).not.toHaveBeenCalled();
    expect(result.current.error).toBe(LEGAL_CONSENT_ERROR);
    expect(document.activeElement).toBe(button);
    button.remove();
  });

  it("runs the action once accepted", () => {
    const { result } = renderHook(() => useLegalConsent());
    act(() => result.current.setAccepted(true));
    const action = vi.fn(() => "done");

    let value: string | undefined;
    act(() => {
      value = result.current.guard(action);
    });

    expect(action).toHaveBeenCalledOnce();
    expect(value).toBe("done");
  });

  it("clears the error when the box is checked", () => {
    const { result } = renderHook(() => useLegalConsent());
    act(() => {
      result.current.guard(vi.fn());
    });
    expect(result.current.error).toBe(LEGAL_CONSENT_ERROR);

    act(() => result.current.setAccepted(true));
    expect(result.current.error).toBeNull();
  });

  it("exposes the current versions of the accepted documents", () => {
    const { result } = renderHook(() => useLegalConsent());
    expect(result.current.documents.map((d) => d.slug)).toEqual([
      "legal-notice",
      "privacy-policy",
    ]);
    for (const d of result.current.documents) expect(d.version).toBeTruthy();
  });

  it("does not depend on any cookie consent state", () => {
    const w = window as Window & {
      OneTrust?: unknown;
      OptanonActiveGroups?: string;
    };
    w.OptanonActiveGroups = ",C0001,";
    delete w.OneTrust;
    const { result } = renderHook(() => useLegalConsent());
    const action = vi.fn();
    act(() => result.current.setAccepted(true));
    act(() => {
      result.current.guard(action);
    });
    expect(action).toHaveBeenCalledOnce();
    delete w.OptanonActiveGroups;
  });
});
