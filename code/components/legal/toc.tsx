// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { slugify } from "@/lib/slugify";

export type TocItem = {
  id: string;
  title: string;
  /** 2 (default) is a section, 3 a part of the one above it. */
  level?: 2 | 3;
};

/** The `##` and `###` headings of a markdown text, outside code fences. */
export function markdownHeadings(markdown: string): TocItem[] {
  const items: TocItem[] = [];
  let fenced = false;
  for (const line of markdown.split("\n")) {
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (match) {
      const title = match[2];
      const id = slugify(title);
      if (id) items.push({ id, title, level: match[1].length === 3 ? 3 : 2 });
    }
  }
  return items;
}

/** "On this page": links to the sections, marking the one being read. */
export function PageToc({ items }: Readonly<{ items: TocItem[] }>) {
  const [active, setActive] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (items.length === 0) return;
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) setActive(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px" },
    );
    headings.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (items.length < 2) return null;

  return (
    <nav aria-label="On this page" className="hidden xl:block">
      <p className="mb-3 font-inter text-xs font-medium tracking-[0.02em] text-neutral-600">
        On this page
      </p>
      <ul className="flex flex-col">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className={cn(
                "block border-l border-[#e5e5e5] py-1.5 text-balance text-[13px] leading-[18px] transition-colors duration-150 hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black",
                item.level === 3 ? "pl-6 text-xs" : "pl-3",
                active === item.id
                  ? "border-black font-normal text-black"
                  : "font-light text-neutral-500",
              )}
            >
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
