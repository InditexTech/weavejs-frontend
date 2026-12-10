// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Logo } from "@/components/utils/logo";
import {
  BookOpen,
  CircleHelp,
  ExternalLink,
  FolderGit2,
  CircleUserRound,
  Cookie,
  SlidersHorizontal,
  House,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import { useGetSession } from "../room-components/hooks/use-get-session";
import { useSignOut } from "@/store/sign-out";
import { SIDEBAR_ID, useSidebar } from "@/store/sidebar";
import { SidebarTrigger } from "./sidebar-trigger";
import { Link, useRouterState } from "@tanstack/react-router";
import { LEGAL_PAGES } from "@/lib/legal-pages";
import { openCookieSettings } from "@/lib/onetrust";
import { UseCasesIcon, FeaturesIcon } from "../utils/nav-icons";
import { CollaborateIcon } from "../icons/collaborate-icon";
import { ReplayIntroIcon } from "../icons/replay-intro-icon";
import { introAvailable, replayIntro } from "@/lib/intro-video";
import { SectionTitle } from "../utils/section-title";
import { BuildInfo } from "../utils/build-info";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarTip } from "./sidebar-tip";
import { ShowcaseUserMenu } from "./showcase.user-menu";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black";

const rowClass = (active: boolean, collapsed: boolean) =>
  cn(
    "flex min-h-[40px] w-full cursor-pointer items-center gap-3 px-3 py-2 text-left tracking-wide transition-colors duration-150 ease-out",
    collapsed ? "justify-center" : "justify-start",
    FOCUS,
    active
      ? "bg-neutral-100 font-normal text-black"
      : "font-light text-neutral-600 hover:bg-neutral-50 hover:text-black",
  );

type RowProps = {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  collapsed: boolean;
};

const RowContent = ({
  label,
  icon,
  collapsed,
  trailing,
}: Readonly<RowProps & { trailing?: React.ReactNode }>) => (
  <>
    <span aria-hidden="true" className="shrink-0">
      {icon}
    </span>
    {!collapsed && <span>{label}</span>}
    {!collapsed && trailing && <span aria-hidden="true">{trailing}</span>}
  </>
);

const NavLink = ({ to, ...row }: Readonly<RowProps & { to: string }>) => (
  <SidebarTip label={row.label} enabled={row.collapsed}>
    <Link
      to={to}
      aria-label={row.label}
      aria-current={row.active ? "page" : undefined}
      className={rowClass(!!row.active, row.collapsed)}
    >
      <RowContent {...row} />
    </Link>
  </SidebarTip>
);

const ExternalRow = ({
  href,
  ...row
}: Readonly<RowProps & { href: string }>) => (
  <SidebarTip label={row.label} enabled={row.collapsed}>
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${row.label} (opens in a new tab)`}
      className={rowClass(false, row.collapsed)}
    >
      <RowContent
        {...row}
        trailing={<ExternalLink strokeWidth={1} className="size-3.5" />}
      />
    </a>
  </SidebarTip>
);

const NavGroup = ({
  title,
  collapsed,
  children,
}: Readonly<{
  title: string;
  collapsed: boolean;
  children: React.ReactNode;
}>) => (
  <div className={cn("flex w-full flex-col", !collapsed && "gap-1")}>
    {collapsed ? (
      <div aria-hidden="true" className="mx-3 my-[12px] h-px bg-[#e5e5e5]" />
    ) : (
      <div className="px-3 pb-1">
        <SectionTitle>{title}</SectionTitle>
      </div>
    )}
    {children}
  </div>
);

const LEGAL_ICONS: Record<string, React.ReactNode> = {
  "/cookies-policy": <Cookie strokeWidth={1} className="size-5" />,
  "/legal-notice": <Scale strokeWidth={1} className="size-5" />,
  "/privacy-policy": <ShieldCheck strokeWidth={1} className="size-5" />,
};

const footerLink = cn(
  "block w-full py-1 text-left font-inter text-xs font-light text-neutral-600 underline-offset-4 hover:text-black hover:underline",
  FOCUS,
);

export const ShowcaseLeftSidebar = () => {
  const location = useRouterState({ select: (s) => s.location });

  const isFeatures = location.pathname.startsWith("/features");
  const isUseCases = location.pathname.startsWith("/use-cases");
  const isHelp = location.pathname === "/help";
  const isRooms = location.pathname.startsWith("/rooms");
  const isHome = location.pathname === "/";

  const ending = useSignOut((s) => s.ending);
  const collapsed = useSidebar((s) => s.collapsed);
  const toggle = useSidebar((s) => s.toggle);
  const hydrate = useSidebar((s) => s.hydrate);

  React.useEffect(() => hydrate(), [hydrate]);

  const { session, isPending } = useGetSession();

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "b" || e.shiftKey || e.altKey) return;
      if (!(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      toggle();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  return (
    <TooltipProvider delayDuration={150} skipDelayDuration={400}>
      <aside
        aria-label="Sidebar"
        className="sidebar-root relative z-20 h-full w-full"
        // Named so that it stays put as pages change, except while signing out:
        // a named element is drawn above the whole page during the change, loader included.
        style={{ viewTransitionName: ending ? undefined : "app-sidebar" }}
      >
        <div
          id={SIDEBAR_ID}
          className={cn(
            // A surface above the page: a hairline and a soft shadow to its right.
            "flex h-full w-full flex-col gap-6 overflow-x-hidden overflow-y-auto border-r border-r-[0.5px] border-[#c9c9c9] bg-white shadow-[8px_0_24px_-16px_rgba(0,0,0,0.28)]",
            collapsed ? "px-3 pt-3 pb-[36px]" : "p-4",
          )}
        >
          <div
            className={cn(
              // The logo's centre is at 48px, level with the titles of the pages.
              collapsed
                ? "flex flex-col items-center gap-3 pt-6 pb-2"
                : "flex items-center justify-between px-3 pt-3 pb-2",
            )}
          >
            {collapsed ? (
              <Logo kind="only-logo" variant="no-text" />
            ) : (
              <Logo kind="landscape" variant="no-text" scale={0.72} />
            )}
            <SidebarTrigger className={collapsed ? undefined : "-mr-[6px]"} />
          </div>

          <nav
            aria-label="Showcase sections"
            className={cn("flex flex-col", collapsed ? "gap-0" : "gap-6")}
          >
            <div className="flex flex-col">
              {!session && !isPending && (
                <NavLink
                  to="/"
                  label="Sign in"
                  active={isHome}
                  collapsed={collapsed}
                  icon={<CircleUserRound strokeWidth={1} className="size-5" />}
                />
              )}
              {(!!session || isPending) && (
                <>
                  <NavLink
                    to="/"
                    label="Home"
                    active={isHome}
                    collapsed={collapsed}
                    icon={<House strokeWidth={1} className="size-5" />}
                  />
                  <NavLink
                    to="/rooms"
                    label="Collaborate"
                    active={isRooms}
                    collapsed={collapsed}
                    icon={
                      <CollaborateIcon strokeWidth={1} className="size-5" />
                    }
                  />
                </>
              )}
              {(!!session || isPending) && (
                <NavLink
                  to="/use-cases"
                  label="Use cases"
                  active={isUseCases}
                  collapsed={collapsed}
                  icon={<UseCasesIcon strokeWidth={1} className="size-5" />}
                />
              )}
              <NavLink
                to="/features"
                label="Features"
                active={isFeatures}
                collapsed={collapsed}
                icon={<FeaturesIcon strokeWidth={1} className="size-5" />}
              />
            </div>
            <NavGroup title="Resources" collapsed={collapsed}>
              <ExternalRow
                href={DOCUMENTATION_URL}
                label="Documentation"
                collapsed={collapsed}
                icon={<BookOpen strokeWidth={1} className="size-5" />}
              />
              <ExternalRow
                href={GITHUB_URL}
                label="Repository"
                collapsed={collapsed}
                icon={<FolderGit2 strokeWidth={1} className="size-5" />}
              />
              {introAvailable() && (
                <>
                  <div
                    role="separator"
                    className="mx-3 my-[12px] h-px bg-[#e5e5e5]"
                  />
                  <SidebarTip label="Replay intro" enabled={collapsed}>
                    <button
                      type="button"
                      aria-label="Replay intro"
                      onClick={replayIntro}
                      className={rowClass(false, collapsed)}
                    >
                      <RowContent
                        label="Replay intro"
                        collapsed={collapsed}
                        icon={
                          <ReplayIntroIcon strokeWidth={1} className="size-5" />
                        }
                      />
                    </button>
                  </SidebarTip>
                </>
              )}
            </NavGroup>
          </nav>

          <div className="mt-auto flex flex-col gap-4">
            {collapsed ? (
              <div className="flex flex-col items-center gap-1">
                {LEGAL_PAGES.map((page) => (
                  <React.Fragment key={page.to}>
                    {page.to === "/cookies-policy" && (
                      <SidebarTip label="Cookie settings">
                        <button
                          type="button"
                          aria-label="Cookie settings"
                          onClick={openCookieSettings}
                          className={rowClass(false, true)}
                        >
                          <SlidersHorizontal
                            strokeWidth={1}
                            className="size-5"
                          />
                        </button>
                      </SidebarTip>
                    )}
                    <NavLink
                      to={page.to}
                      label={page.title}
                      active={location.pathname === page.to}
                      collapsed
                      icon={LEGAL_ICONS[page.to]}
                    />
                  </React.Fragment>
                ))}
                <SidebarTip label="Help">
                  <Link
                    to="/help"
                    aria-label="Help"
                    aria-current={isHelp ? "page" : undefined}
                    className={rowClass(isHelp, true)}
                  >
                    <CircleHelp strokeWidth={1} className="size-5" />
                  </Link>
                </SidebarTip>
              </div>
            ) : (
              <div className="flex flex-col gap-4 px-3">
                <nav aria-label="Legal and help" className="flex flex-col">
                  {LEGAL_PAGES.map((page) => {
                    const current = location.pathname === page.to;
                    return (
                      <React.Fragment key={page.to}>
                        {page.to === "/cookies-policy" && (
                          <button
                            type="button"
                            onClick={openCookieSettings}
                            className={cn(footerLink, "cursor-pointer")}
                          >
                            Cookie settings
                          </button>
                        )}
                        <Link
                          to={page.to}
                          aria-current={current ? "page" : undefined}
                          className={cn(
                            footerLink,
                            current && "text-black underline",
                          )}
                        >
                          {page.title}
                        </Link>
                      </React.Fragment>
                    );
                  })}
                  <Link
                    to="/help"
                    aria-current={isHelp ? "page" : undefined}
                    className={cn(footerLink, isHelp && "text-black underline")}
                  >
                    Help
                  </Link>
                </nav>
                <div className="border-t-[0.5px] border-[#c9c9c9] pt-3">
                  <BuildInfo />
                </div>
              </div>
            )}

            {session?.user && (
              <ShowcaseUserMenu user={session.user} showCopyUserId />
            )}
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
};
