// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PersonalDataNotice } from "./personal-data-notice";

afterEach(cleanup);

describe("PersonalDataNotice", () => {
  it("tells to avoid personal data, in English, with the links to the two documents", () => {
    render(<PersonalDataNotice accepted={false} onAcceptedChange={() => {}} />);

    expect(
      screen.getByText("Avoid including personal data on this platform."),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Privacy Policy" }).getAttribute("href"),
    ).toBe("/privacy-policy");
    expect(
      screen
        .getByRole("link", { name: "Terms and Conditions" })
        .getAttribute("href"),
    ).toBe("/legal-notice");
  });

  it("is agreed with a checkbox, and can be taken back", () => {
    const onAcceptedChange = vi.fn();
    const { rerender } = render(
      <PersonalDataNotice
        accepted={false}
        onAcceptedChange={onAcceptedChange}
      />,
    );

    const box = screen.getByRole("checkbox", { name: "I agree" });
    expect(box.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(box);
    expect(onAcceptedChange).toHaveBeenLastCalledWith(true);

    rerender(
      <PersonalDataNotice accepted onAcceptedChange={onAcceptedChange} />,
    );
    const checked = screen.getByRole("checkbox", { name: "I agree" });
    expect(checked.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(checked);
    expect(onAcceptedChange).toHaveBeenLastCalledWith(false);
  });
});
