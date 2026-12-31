<!--
SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)

SPDX-License-Identifier: Apache-2.0
-->

# Reading pages

Pages that are read more than they are used: the legal pages (Cookies Policy,
Legal Notice, Privacy Policy) and Help. They share one layout, one type scale
and one table of contents, so a new page of this kind should reuse them and not
invent its own.

The intro video never opens on them by itself, even on a first visit: a policy
opened from the cookie settings is there to be read. It is still played when it
is asked for ("Watch the intro video" on Help, "Replay intro" in the sidebar).
`isReadingPage()` in `lib/legal-pages.ts` is the single list of these paths, and
it also decides which pages a person with legal documents pending can open.

## Anatomy

```
ShowcaseShell                    sidebar + <main id="main-content">
└─ LegalPage                     title, content column, "On this page"
   ├─ <h1>                       PAGE_TITLE (lib/page-title.ts)
   ├─ <article>                  the content: markdown, or children
   └─ PageToc                    legal/toc.tsx, at the right
```

| File                                     | What it owns                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| `components/showcase/showcase-shell.tsx` | The sidebar columns, the `<main>` landmark and the skip link.                     |
| `components/legal/legal-page.tsx`        | The layout of a reading page.                                                     |
| `components/legal/prose.ts`              | The classes of the content: headings, text, lists, tables, links, `code`, `kbd`.  |
| `components/legal/markdown.tsx`          | Renders markdown with those classes and gives every `##` and `###` an id.         |
| `components/legal/toc.tsx`               | "On this page", and `markdownHeadings()` to read the sections of a markdown text. |
| `lib/page-title.ts`                      | The style and the top space of the title.                                         |
| `lib/slugify.ts`                         | The ids of the headings.                                                          |

## Type

| Element             | Size                                                               | Weight               |
| ------------------- | ------------------------------------------------------------------ | -------------------- |
| Title (`h1`)        | 32px on a 40px line                                                | light (300)          |
| `h2`                | 18px                                                               | medium               |
| `h3`                | 16px                                                               | medium               |
| Text, lists         | 14px on a 24px line, grey `#595959`                                | light                |
| Tables              | 14px, grey `#595959`                                               | light, header medium |
| `code`              | 13px mono                                                          |                      |
| `kbd`               | 12px mono, 1px border                                              |                      |
| Note (`prose.note`) | 14px on a 20px line, grey `#595959`                                | light                |
| Link (`prose.link`) | as the text around it, full ink, underlined; no underline on hover |                      |

The note is the line that closes a page of cards ("Missing one...?" on Features
and Use cases). Every link on any page uses `prose.link`, so a link looks the
same in a legal text, in Help and at the foot of a hub.

Use the classes of `prose.ts`. Do not write `text-sm` or `leading-*` on the
content of a reading page.

## Spacing

The spacing steps of this project are not Tailwind's: `--spacing-7` is 32px,
`--spacing-8` is 40px, `--spacing-10` is 56px (see `globals.css`). Use the
classes of `prose.ts`, and an explicit value such as `pt-[32px]` or
`leading-[32px]` when you need a number that is not there.

| What                             | Value                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| Space above the title            | 28px, so the centre of the title is at 48px, level with the logo of the open sidebar |
| Title to the first element       | 40px                                                                                 |
| Side padding of the page         | 40px                                                                                 |
| Width of the content             | up to 720px                                                                          |
| Paragraphs and lists             | 12px above and below                                                                 |
| `h2`                             | 56px above, 12px below                                                               |
| `h3`                             | 32px above, 12px below                                                               |
| Tables                           | 14px, grey `#595959`                                                                 | light, header medium |
| The first element of the content | no top margin (the 40px of the title is enough)                                      |

On Help each section is a `<section>`, and the 56px above an `h2` comes from the
`mt-10` of `prose.h2`; the first section has none.

## "On this page"

- It is a sticky column of 200px at the right of the content, 48px from it, and
  only from 1280px (`xl`). Below that it is hidden.
- Markdown pages need nothing: it lists their `##` headings, with the `###` ones
  indented under them, and each heading gets the id `slugify(its text)`.
- Pages written in code give the sections to `LegalPage`:

  ```tsx
  const SECTIONS: TocItem[] = [{ id: "about", title: "About this app" }];
  <LegalPage title="Help" toc={SECTIONS}>
    …
  </LegalPage>;
  ```

  and every section needs an `h2` with that id (`scroll-mt-[32px]`, so the
  title is not hidden when it is jumped to).

- It is not shown with fewer than two entries, so a page with a single heading
  and no `###` has none.
- The section being read is marked with `aria-current="location"`.

## Adding a page

**A page of text (markdown)**

1. Add `content/legal/<name>.md`. Start with `##`: the title of the page is the
   `h1`.
2. Add `src/routes/<name>.tsx`:

   ```tsx
   export const Route = createFileRoute("/<name>")({
     component: () => <LegalPage title="Title" markdown={markdown} />,
     head: () => ({ meta: [{ title: "Title | Weave.js" }] }),
   });
   ```

3. Add it to `LEGAL_PAGES` in `lib/legal-pages.ts` so the sidebar links to it,
   and to `READING_PAGE` in the same file so that it counts as a reading page.

**A page written in code (like Help)**

Use `LegalPage` with `children` and the `toc` prop, build the sections with the
`Section` pattern of `help-page.tsx`, and take every class from `prose.ts`. Link
it from the sidebar (`showcase.left-sidebar.tsx`), and add its path to the check
that marks the Showcase row as not active.

## Accessibility

- One `<main id="main-content">` per page; the sidebar is an `<aside>`; the
  first thing to tab to is "Skip to content".
- Tables have a `<caption>` (hidden when the heading says it) and
  `scope="col"` on their header cells.
- Links that leave the app say "(opens in a new tab)" to a screen reader.
- Do not skip heading levels: `h1`, then `h2`, then `h3`.

## Check

- The title is level with the logo: both centres at y=48 with the sidebar open.
- `npx vitest run` (the tests of `toc`, `slugify` and `markdown`).
- Look at the page with the sidebar open and collapsed, and at 1024px and
  1920px wide.
