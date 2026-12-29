// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LegalConsentCheckbox } from "./legal-consent-checkbox";
import { LEGAL_CONSENT_ERROR, useLegalConsent } from "./use-legal-consent";

function Harness() {
  const { accepted, setAccepted, error, guard, checkboxRef } =
    useLegalConsent();
  return (
    <>
      <LegalConsentCheckbox
        checked={accepted}
        onCheckedChange={setAccepted}
        error={error}
        checkboxRef={checkboxRef}
      />
      <button aria-disabled={!accepted} onClick={() => guard(() => undefined)}>
        login
      </button>
    </>
  );
}

afterEach(cleanup);

describe("LegalConsentCheckbox", () => {
  it("is unchecked and required by default", () => {
    render(<Harness />);
    const box = screen.getByRole("checkbox");
    expect(box.getAttribute("aria-checked")).toBe("false");
    expect(box.getAttribute("aria-required")).toBe("true");
    expect(box.getAttribute("aria-invalid")).toBeNull();
  });

  it("has a single checkbox: only the Terms are accepted", () => {
    render(<Harness />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    const box = screen.getByRole("checkbox");
    expect(box.id).toBeTruthy();
    const label = document.querySelector(`label[for="${box.id}"]`);
    expect(label?.textContent).toContain("Terms and Conditions");
    expect(label?.textContent).not.toContain("Privacy Policy");
    expect(
      screen.getByText(/you confirm you have read the/).textContent,
    ).toContain("Privacy Policy");
  });

  it("links to the terms and privacy pages in a new tab and says so", () => {
    render(<Harness />);
    const links = [
      ["Terms and Conditions", "/legal-notice"],
      ["Privacy Policy", "/privacy-policy"],
    ];
    for (const [name, href] of links) {
      const a = screen.getByRole("link", {
        name: new RegExp(`^${name} ?\\(opens in a new tab\\)$`),
      });
      expect(a.getAttribute("href")).toBe(href);
      expect(a.getAttribute("target")).toBe("_blank");
    }
  });

  it("announces an error, marks the box invalid and focuses it on a blocked attempt", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "login" }));

    const box = screen.getByRole("checkbox");
    expect(screen.getByRole("alert").textContent).toBe(LEGAL_CONSENT_ERROR);
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(box);
    const described = box.getAttribute("aria-describedby") ?? "";
    expect(described.split(" ")).toContain(screen.getByRole("alert").id);
  });

  it("removes the error when the box is checked", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "login" }));
    fireEvent.click(screen.getByRole("checkbox"));

    expect(screen.getByRole("alert").textContent).toBe("");
    expect(
      screen.getByRole("checkbox").getAttribute("aria-invalid"),
    ).toBeNull();
    expect(
      screen
        .getByRole("button", { name: "login" })
        .getAttribute("aria-disabled"),
    ).toBe("false");
  });
});
