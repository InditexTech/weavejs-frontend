// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const image = (imageId: string, parentImageId: string | null = null) => ({
  imageId,
  parentImageId,
  roomId: "room",
  status: "completed",
  operation: parentImageId ? "image-adjustment" : "uploaded",
  removalJobId: null,
  createdAt: "2026-01-01",
});

let pages: ReturnType<typeof image>[][] = [];
let onPage: Record<string, string>[] = [];

const getImages = vi.fn(
  async (_room: string, offset: number, limit: number, versions?: boolean) => {
    const all = pages.flat();
    if (!versions) {
      const originals = all.filter((i) => !i.parentImageId);
      return { items: originals.slice(0, limit), total: originals.length };
    }
    let start = 0;
    const page = pages.find((p) => {
      const found = start === offset;
      if (!found) start += p.length;
      return found;
    });
    return { items: page ?? [], total: all.length };
  },
);

vi.mock("@/api/v2/get-images", () => ({
  getImages: (...args: Parameters<typeof getImages>) => getImages(...args),
}));
vi.mock("@inditextech/weave-react", () => ({
  useWeave: (selector: (s: unknown) => unknown) =>
    selector({
      instance: {},
      appState: {
        weave: {
          props: {
            children: [
              {
                key: "mainLayer",
                props: {
                  children: onPage.map((props) => ({
                    key: "n",
                    props: { nodeType: "image", ...props },
                  })),
                },
              },
            ],
          },
        },
      },
    }),
}));
vi.mock("@/store/store", () => ({
  useCollaborationRoom: (selector: (s: unknown) => unknown) =>
    selector({
      room: "room",
      sidebar: { active: "images" },
      features: { workloads: true },
    }),
}));
vi.mock("@/store/ia-chat", () => ({ useIAChat: () => false }));
vi.mock("../hooks/use-get-session", () => ({
  useGetSession: () => ({ session: undefined }),
}));
vi.mock("react-intersection-observer", () => ({
  useOnInView: () => () => {},
}));
vi.mock("../sidebar-header", () => ({ SidebarHeader: () => null }));
vi.mock("./uploaded.image", () => ({
  UploadedImage: ({ image }: { image: { imageId: string } }) => (
    <span data-testid="image">{image.imageId}</span>
  ),
}));
vi.mock("./generated-image.image", () => ({
  GeneratedImage: ({ image }: { image: { imageId: string } }) => (
    <span data-testid="image">{image.imageId}</span>
  ),
}));
vi.mock("../tile-actions", () => ({
  TileActions: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TileAction: ({ label, disabled }: { label: string; disabled?: boolean }) => (
    <button disabled={disabled}>{label}</button>
  ),
}));
vi.mock("../panel-footer", () => ({
  PanelCountFooter: ({ count }: { count: number }) => (
    <span data-testid="count">{count}</span>
  ),
}));

import { ImagesLibrary } from "./images-library";

const renderLibrary = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ImagesLibrary />
    </QueryClientProvider>,
  );
const listed = () =>
  screen.queryAllByTestId("image").map((el) => el.textContent);

describe("ImagesLibrary versions", () => {
  afterEach(() => {
    cleanup();
    onPage = [];
  });

  it("lists and counts the originals and the version in use", async () => {
    pages = [[image("o"), image("v1", "o"), image("v2", "o")]];
    onPage = [{ imageId: "v2", originalImageId: "o" }];
    renderLibrary();

    await waitFor(() =>
      expect(screen.getByTestId("count").textContent).toBe("2"),
    );
    expect(listed().sort()).toEqual(["o", "v2"]);
    expect(
      screen
        .getAllByRole("button", { name: "In use, it cannot be deleted" })
        .every((el) => (el as HTMLButtonElement).disabled),
    ).toBe(true);
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  });

  it("loads past a page of hidden versions", async () => {
    pages = [[image("v1", "o"), image("v2", "o")], [image("o")]];
    renderLibrary();

    await waitFor(() => expect(listed()).toEqual(["o"]));
  });
});
