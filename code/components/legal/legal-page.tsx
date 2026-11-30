// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Toaster } from "@/components/ui/sonner";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { Markdown } from "./markdown";
import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";
import { PageToc, markdownHeadings, type TocItem } from "./toc";

type LegalPageProps = {
  title: string;
  markdown?: string;
  /** The content, when it is not markdown. */
  children?: React.ReactNode;
  /** The sections for "On this page"; taken from the markdown when not given. */
  toc?: TocItem[];
};

export function LegalPage({
  title,
  markdown,
  children,
  toc,
}: Readonly<LegalPageProps>) {
  const items =
    toc ?? (markdown === undefined ? [] : markdownHeadings(markdown));

  return (
    <>
      <ShowcaseShell contentClassName="overflow-y-auto">
        <div className="flex items-start gap-[48px] px-8 pb-8">
          <div
            className={`w-full max-w-[720px] ${PAGE_TITLE_TOP} flex flex-col gap-8`}
          >
            <h1 className={`${PAGE_TITLE} text-balance`}>{title}</h1>
            <article className="[&>:first-child]:!mt-0">
              {markdown === undefined ? (
                children
              ) : (
                <Markdown>{markdown}</Markdown>
              )}
            </article>
          </div>
          <div
            className={`sticky top-0 hidden w-[200px] shrink-0 xl:block ${PAGE_TITLE_TOP}`}
          >
            <PageToc items={items} />
          </div>
        </div>
      </ShowcaseShell>
      <Toaster
        offset={16}
        mobileOffset={16}
        toastOptions={{
          classNames: {
            toast: "w-full !font-light text-xs drop-shadow",
            content: "w-full",
            title: "w-full !font-light text-sm",
            description: "w-full !font-light text-xs !text-black",
          },
          style: {
            borderRadius: "0px",
            boxShadow: "none",
          },
        }}
      />
    </>
  );
}
