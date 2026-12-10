// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import React from "react";
import { slugify } from "@/lib/slugify";
import { prose } from "./prose";

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return `${node}`;
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return textOf(node.props.children);
  return "";
}

const components: Components = {
  h1: (p) => <h1 className="text-2xl font-normal mb-5" {...strip(p)} />,
  h2: (p) => (
    <h2
      id={slugify(textOf(p.children))}
      className={`${prose.h2} scroll-mt-[32px]`}
      {...strip(p)}
    />
  ),
  h3: (p) => (
    <h3
      id={slugify(textOf(p.children))}
      className={`${prose.h3} scroll-mt-[32px]`}
      {...strip(p)}
    />
  ),
  p: (p) => <p className={prose.p} {...strip(p)} />,
  ul: (p) => <ul className={prose.ul} {...strip(p)} />,
  ol: (p) => <ol className={prose.ol} {...strip(p)} />,
  li: (p) => <li className={prose.li} {...strip(p)} />,
  table: (p) => (
    <div className={prose.tableWrap}>
      <table className={prose.table} {...strip(p)} />
    </div>
  ),
  th: (p) => <th scope="col" className={prose.th} {...strip(p)} />,
  td: (p) => <td className={prose.td} {...strip(p)} />,
  code: (p) => <code className={prose.code} {...strip(p)} />,
  a: ({ href, children }) => {
    const external = /^https?:\/\//i.test(href ?? "");
    return (
      <a
        href={href}
        className={prose.link}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  },
};

function strip<T extends { node?: unknown }>(props: T) {
  const { node: _node, ...rest } = props;
  void _node;
  return rest;
}

export function Markdown({ children }: Readonly<{ children: string }>) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
