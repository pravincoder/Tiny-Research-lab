"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ExternalLink, Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "./Container";

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-card/95 backdrop-blur-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-navy focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-navy transition-opacity hover:opacity-90"
            onClick={() => setMobileOpen(false)}
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-teal">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="font-heading text-sm font-semibold leading-tight sm:text-base">
                {SITE_CONFIG.name}
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-wider text-ink-secondary sm:block">
                {SITE_CONFIG.tagline}
              </span>
            </span>
          </Link>

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Primary navigation"
          >
            {SITE_CONFIG.navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-surface text-violet"
                      : "text-ink-secondary hover:bg-surface hover:text-navy"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-navy bg-navy px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-panel"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-navy transition-colors hover:bg-surface lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {mobileOpen ? (
        <div
          id="mobile-nav-menu"
          className="border-t border-border-subtle bg-card lg:hidden"
        >
          <Container className="py-4">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {SITE_CONFIG.navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-surface text-violet"
                        : "text-ink-secondary hover:bg-surface hover:text-navy"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy px-3 py-2 text-sm font-medium text-white"
              >
                <span>Explore GitHub Repository</span>
                <ExternalLink className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              </a>
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
