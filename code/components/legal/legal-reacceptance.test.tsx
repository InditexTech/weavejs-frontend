// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { LegalApiError } from "@/api/legal/legal-url";

const getStatus = vi.hoisted(() => vi.fn());
const post = vi.hoisted(() => vi.fn());
const confirmSignOut = vi.hoisted(() => vi.fn());
const navigate = vi.hoisted(() => vi.fn());
const archived = vi.hoisted(() => ({
  list: [] as { slug: string; version: string; effective: string }[],
}));

vi.mock("@/api/legal/get-legal-acceptance-status", () => ({
  getLegalAcceptanceStatus: getStatus,
}));
vi.mock("@/api/legal/post-legal-acceptance", () => ({
  postLegalAcceptance: post,
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));
vi.mock("@/src/providers", () => ({ queryClient: { clear: vi.fn() } }));
vi.mock("@/store/sign-out", () => ({
  useSignOut: (selector: (s: { confirm: unknown }) => unknown) =>
    selector({ confirm: confirmSignOut }),
}));
vi.mock("@/lib/legal-documents", async (original) => ({
  ...(await original<typeof import("@/lib/legal-documents")>()),
  listArchivedDocuments: () => archived.list,
}));

import { useLegalStatus } from "@/store/legal-status";
import { LegalReacceptance } from "./legal-reacceptance";

const TERMS = { slug: "legal-notice", version: "2.0" } as const;
const PRIVACY = { slug: "privacy-policy", version: "2.0" } as const;

const open = (pending: readonly (typeof TERMS | typeof PRIVACY)[]) => {
  useLegalStatus.getState().setPending([...pending]);
  return render(<LegalReacceptance />);
};
const accept = () =>
  screen.getByRole("button", { name: "Accept and continue" });

beforeEach(() => {
  getStatus.mockReset();
  post.mockReset();
  confirmSignOut.mockReset();
  archived.list = [];
  useLegalStatus.getState().reset();
});
afterEach(cleanup);

describe("LegalReacceptance", () => {
  it("names both documents, with one checkbox for the Terms and a line for the Privacy Policy", () => {
    open([TERMS, PRIVACY]);
    expect(
      screen.getByRole("heading", {
        name: "We updated our Terms and Privacy Policy",
      }),
    ).toBeTruthy();
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(
      screen.getByText(/I accept the new Terms and Conditions/),
    ).toBeTruthy();
    expect(
      screen.getByText(/you confirm you have read the new Privacy Policy/),
    ).toBeTruthy();
    expect(screen.getAllByText(/Version 2\.0/)).toHaveLength(2);
  });

  it("puts focus on the heading when it appears", () => {
    open([TERMS]);
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { level: 1 }),
    );
  });

  it("links to the new version, and to the previous one when it is kept", () => {
    archived.list = [
      { slug: "legal-notice", version: "1.0", effective: "2020-01-01" },
    ];
    open([TERMS]);
    const read = screen.getByRole("link", { name: /Read the new version/ });
    expect(read.getAttribute("href")).toBe("/legal-notice");
    expect(read.getAttribute("target")).toBe("_blank");
    expect(read.textContent).toContain("opens in a new tab");
    const compare = screen.getByRole("link", {
      name: /Compare with version 1\.0/,
    });
    expect(compare.getAttribute("href")).toBe("/legal-notice/1.0");
  });

  it("offers no comparison when the previous version is not kept", () => {
    open([TERMS]);
    expect(screen.queryByRole("link", { name: /Compare with/ })).toBeNull();
  });

  it("does not claim the Privacy Policy changed when only the Terms are pending", () => {
    open([TERMS]);
    expect(
      screen.getByRole("heading", {
        name: "We updated our Terms and Conditions",
      }),
    ).toBeTruthy();
    expect(screen.queryByText(/Privacy Policy/)).toBeNull();
    expect(screen.getByRole("checkbox")).toBeTruthy();
  });

  it("shows no checkbox when only the Privacy Policy is pending, and continues", async () => {
    post.mockResolvedValue({ upToDate: true, pending: [] });
    open([PRIVACY]);
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(accept().getAttribute("aria-disabled")).toBe("false");
    fireEvent.click(accept());
    await waitFor(() => expect(post).toHaveBeenCalledWith([PRIVACY]));
  });

  it("posts nothing, marks the checkbox invalid and focuses it when the Terms are not accepted", () => {
    open([TERMS, PRIVACY]);
    expect(accept().getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(accept());

    const box = screen.getByRole("checkbox");
    expect(post).not.toHaveBeenCalled();
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(box);
    expect(screen.getByRole("alert").textContent).toBe(
      "Accept the Terms and Conditions to continue.",
    );
    expect(box.getAttribute("aria-describedby")).toBe(
      screen.getByRole("alert").id,
    );
  });

  it("posts every pending document once the Terms are accepted", async () => {
    post.mockResolvedValue({ upToDate: true, pending: [] });
    open([TERMS, PRIVACY]);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(accept());
    await waitFor(() => expect(post).toHaveBeenCalledWith([TERMS, PRIVACY]));
    await waitFor(() => expect(useLegalStatus.getState().pending).toEqual([]));
  });

  it("makes one post when the button is activated twice", async () => {
    let finish: (v: unknown) => void = () => undefined;
    post.mockReturnValue(new Promise((r) => (finish = r)));
    open([TERMS]);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(accept());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Saving…" })).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Saving…" }));
    finish({ upToDate: true, pending: [] });
    await waitFor(() =>
      expect(useLegalStatus.getState().accepting).toBe(false),
    );
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("stays, says so and can be tried again when the post fails", async () => {
    post.mockRejectedValueOnce(new LegalApiError(500));
    post.mockResolvedValueOnce({ upToDate: true, pending: [] });
    open([TERMS]);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(accept());
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain("couldn't save"),
    );
    expect(useLegalStatus.getState().pending).toEqual([TERMS]);

    fireEvent.click(accept());
    await waitFor(() => expect(post).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(useLegalStatus.getState().pending).toEqual([]));
  });

  it("shows the new documents when a version is no longer current", async () => {
    post.mockRejectedValue(new LegalApiError(400, "LEGAL_VERSION_NOT_CURRENT"));
    getStatus.mockResolvedValue({
      upToDate: false,
      pending: [{ slug: "legal-notice", version: "3.0" }],
    });
    open([TERMS]);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(accept());
    await waitFor(() => expect(screen.getByText(/Version 3\.0/)).toBeTruthy());
    expect(screen.getByRole("alert").textContent).toContain(
      "changed while you were reading",
    );
  });

  it("signs out from the review", () => {
    open([TERMS]);
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(confirmSignOut).toHaveBeenCalledTimes(1);
  });

  it("takes the user to the home once the session has ended", async () => {
    open([TERMS]);
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    const goHome = confirmSignOut.mock.calls[0][0] as () => Promise<void>;
    await goHome();
    expect(navigate).toHaveBeenCalledWith({ to: "/" });
  });
});
