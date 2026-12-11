// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { socialMeta } from "./social-meta";

const find = (tags: ReturnType<typeof socialMeta>, key: string) =>
  tags.find((t) => ("property" in t ? t.property : t.name) === key)?.content;

describe("socialMeta", () => {
  const tags = socialMeta({
    origin: "https://weavejs-dev.cloud.inditex.com",
    title: "Weave.js",
    description: "A description",
  });

  it("builds absolute image URLs from the origin", () => {
    const image = "https://weavejs-dev.cloud.inditex.com/og-image.png";
    expect(find(tags, "og:image")).toBe(image);
    expect(find(tags, "twitter:image")).toBe(image);
    expect(find(tags, "og:url")).toBe("https://weavejs-dev.cloud.inditex.com/");
  });

  it("versions the image URL when a version is given", () => {
    const versioned = socialMeta({
      origin: "https://weavejs.cloud.inditex.com",
      title: "Weave.js",
      description: "A description",
      imageVersion: "ab12cd34",
    });
    const image = "https://weavejs.cloud.inditex.com/og-image.png?v=ab12cd34";
    expect(find(versioned, "og:image")).toBe(image);
    expect(find(versioned, "twitter:image")).toBe(image);
  });

  it("includes every required tag with a value", () => {
    for (const key of [
      "og:type",
      "og:site_name",
      "og:title",
      "og:description",
      "og:url",
      "og:image",
      "og:image:width",
      "og:image:height",
      "og:image:alt",
      "twitter:card",
      "twitter:image",
    ]) {
      expect(find(tags, key), key).toBeTruthy();
    }
    expect(find(tags, "twitter:card")).toBe("summary_large_image");
  });
});
