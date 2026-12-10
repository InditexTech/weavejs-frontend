// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Hotkey } from "@/components/ui/hotkey";
import React from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LegalPage } from "@/components/legal/legal-page";
import { prose } from "@/components/legal/prose";
import type { TocItem } from "@/components/legal/toc";
import { DOCUMENTATION_URL, GITHUB_URL, ISSUES_URL } from "@/lib/constants";
import { versionsText } from "@/lib/versions-text";
import weavePackage from "../../node_modules/@inditextech/weave-sdk/package.json";
import weaveReactHelperPackage from "../../node_modules/@inditextech/weave-react/package.json";
import weaveStoreStandalonePackage from "../../node_modules/@inditextech/weave-store-standalone/package.json";
import weaveStorePackage from "../../node_modules/@inditextech/weave-store-azure-web-pubsub/package.json";
import {
  HELP_CATEGORIES,
  isShortcutAvailable,
} from "@/components/room-components/help/help-shortcuts-data";
import { introAvailable, replayIntro } from "@/lib/intro-video";

const PACKAGES = [
  weavePackage,
  weaveReactHelperPackage,
  weaveStoreStandalonePackage,
  weaveStorePackage,
] as const;

const SECTIONS: TocItem[] = [
  { id: "about", title: "About this app" },
  { id: "get-started", title: "Get started" },
  { id: "rooms", title: "Rooms" },
  { id: "features", title: "Features and use cases" },
  { id: "canvas", title: "Working on the canvas" },
  { id: "versions", title: "Versions in use" },
  { id: "report", title: "Report a problem" },
];

type Shortcut = [combo: string, what: string];

const APP_SHORTCUTS: Shortcut[] = [
  ["/", "Jump to the search of the rooms list"],
  ["Mod+B", "Open or close the sidebar"],
];

const FEATURE_SHORTCUTS: Shortcut[] = [
  ["Mod+K", "Search the features and jump to one"],
  ["/", "Search the features and jump to one"],
];

const CANVAS_GROUPS = HELP_CATEGORIES.map((category) => ({
  title: category.label,
  rows: category.shortcuts
    .filter((shortcut) => isShortcutAvailable(shortcut, { threads: true }))
    .map((shortcut): Shortcut => [
      shortcut.hotkey,
      shortcut.requires === "threads"
        ? `${shortcut.label}, when comments are enabled`
        : shortcut.label,
    ]),
}));

const Section = ({
  id,
  title,
  children,
}: Readonly<{ id: string; title: string; children: React.ReactNode }>) => (
  <section aria-labelledby={id} className="mt-10 first:mt-0">
    <h2 id={id} className={`${prose.h2} !mt-0 scroll-mt-[32px]`}>
      {title}
    </h2>
    {children}
  </section>
);

const P = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <p className={prose.p}>{children}</p>
);

const External = ({
  href,
  children,
}: Readonly<{ href: string; children: React.ReactNode }>) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`${prose.link} inline-flex items-center gap-1`}
  >
    {children}
    <ExternalLink aria-hidden="true" strokeWidth={1} className="size-3.5" />
    <span className="sr-only">(opens in a new tab)</span>
  </a>
);

const ShortcutTable = ({
  title,
  rows,
}: Readonly<{ title: string; rows: Shortcut[] }>) => (
  <div className={prose.tableWrap}>
    <table className={prose.table}>
      <caption className="sr-only">{title}</caption>
      <thead>
        <tr>
          <th scope="col" className={`${prose.th} w-[40%]`}>
            Keys
          </th>
          <th scope="col" className={prose.th}>
            {title}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([combo, what]) => (
          <tr key={`${combo}-${what}`}>
            <td className={prose.td}>
              <Hotkey keys={combo} />
            </td>
            <td className={prose.td}>{what}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export function HelpPage() {
  const copyVersions = async () => {
    const text = versionsText(
      PACKAGES.map((pkg) => ({ name: pkg.name, version: pkg.version })),
    );
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Versions copied");
    } catch {
      toast.error("Couldn't copy the versions");
    }
  };

  return (
    <LegalPage title="Help" toc={SECTIONS}>
      <Section id="about" title="About this app">
        <P>
          This is the Weave.js showcase: a reference frontend that shows what
          you can build with Weave.js, an open-source framework for building
          collaborative, real-time visual canvases on the web.
        </P>
        <P>
          Read the <External href={DOCUMENTATION_URL}>documentation</External>{" "}
          or browse the code on <External href={GITHUB_URL}>GitHub</External>.
        </P>
      </Section>

      <Section id="get-started" title="Get started">
        <ol className={prose.ol}>
          <li className={prose.li}>
            Sign in with your Google or GitHub account.
          </li>
          <li className={prose.li}>
            Choose <b>Create a room</b>, give it a name and open it from the
            list.
          </li>
          <li className={prose.li}>
            Draw, and add shapes, lines, text and images with the tools of the
            canvas.
          </li>
          <li className={prose.li}>
            Share the access link of the room, or its code, so that others can
            join you.
          </li>
        </ol>
        {introAvailable() && (
          <P>
            <button
              type="button"
              onClick={replayIntro}
              className="cursor-pointer underline underline-offset-4 hover:text-black"
            >
              Watch the intro video
            </button>{" "}
            again.
          </P>
        )}
      </Section>

      <Section id="rooms" title="Rooms">
        <P>
          Your work lives in rooms. A room is a canvas shared by everybody who
          is in it, and you can show or hide the cursors of the others.
        </P>
        <P>
          To enter somebody else&apos;s room, choose <b>Join a room</b> and use
          the code that the owner, or any participant of the room, shared with
          you.
        </P>
        <P>
          Each room card has an action to share an access link. If you own the
          room, you can also edit it or delete it. Use the All, Active and
          Archived tabs to find a room, and switch between the grid and the list
          to see them the way you prefer.
        </P>
        <ShortcutTable title="In the app" rows={APP_SHORTCUTS} />
      </Section>

      <Section id="features" title="Features and use cases">
        <P>
          Features is a set of small boards, each one showing a single
          capability of Weave.js that you can try on a live canvas. Use cases
          are complete products built with it, such as an image editor.
        </P>
        <ShortcutTable title="In the features" rows={FEATURE_SHORTCUTS} />
      </Section>

      <Section id="canvas" title="Working on the canvas">
        <P>
          These are the keyboard shortcuts of a room. Open the same list inside
          a room with <Hotkey keys="Alt+Mod+C" />.
        </P>
        {CANVAS_GROUPS.map((group) => (
          <React.Fragment key={group.title}>
            <h3 className={prose.h3}>{group.title}</h3>
            <ShortcutTable title={group.title} rows={group.rows} />
          </React.Fragment>
        ))}
      </Section>

      <Section id="versions" title="Versions in use">
        <P>
          The version of this app and of the Weave.js packages it is built with.
          Quote them if you report a problem.
        </P>
        <div className={prose.tableWrap}>
          <table className={prose.table}>
            <caption className="sr-only">Versions in use</caption>
            <thead>
              <tr>
                <th scope="col" className={prose.th}>
                  Package
                </th>
                <th scope="col" className={prose.th}>
                  Version
                </th>
              </tr>
            </thead>
            <tbody>
              {PACKAGES.map((pkg) => (
                <tr key={pkg.name}>
                  <td className={prose.td}>
                    <External
                      href={`https://www.npmjs.com/package/${pkg.name}`}
                    >
                      <code className={prose.code}>{pkg.name}</code>
                    </External>
                  </td>
                  <td className={prose.td}>
                    <code className={prose.code}>v{pkg.version}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button
          variant="outline"
          className="mt-1 cursor-pointer rounded-none font-light tracking-wide"
          onClick={() => void copyVersions()}
        >
          COPY VERSIONS
        </Button>
      </Section>

      <Section id="report" title="Report a problem">
        <P>
          Found a bug, or have an idea? Open an issue on{" "}
          <External href={ISSUES_URL}>GitHub</External> and include the versions
          above.
        </P>
      </Section>
    </LegalPage>
  );
}
