"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { label: "About us", href: "/about-us" },
  { label: "Find a job", href: "/careers" },
  { label: "Find talent", href: "/#find-talent" },
  { label: "Test your skills", href: "/#test-skills" },
  { label: "Contact us", href: "/#contact-us" },
] as const;

const SCROLL_THRESHOLD = 12;

export function MarketingHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const atTop = !scrolled;
  const heroNav = atTop && isHome;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        atTop
          ? "border-b border-transparent bg-transparent"
          : "border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={`shrink-0 overflow-hidden rounded-xl border p-1.5 shadow-sm transition hover:opacity-90 ${
            heroNav
              ? "border-white/40 bg-white/95"
              : "border-slate-200/90 bg-white/95 backdrop-blur-sm"
          }`}
        >
          <Image
            src="/jobbersoft-logo.png"
            alt="Jobbersoft"
            width={200}
            height={48}
            className="h-9 w-auto sm:h-10"
            priority
          />
        </Link>

        <nav
          className={`flex max-w-[min(100%,42rem)] items-center justify-end gap-x-3 gap-y-1 overflow-x-auto text-xs font-medium sm:gap-x-5 sm:text-sm ${
            heroNav ? "text-white/95" : "text-slate-700"
          }`}
          aria-label="Main"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap transition ${
                heroNav ? "hover:text-white" : "hover:text-brand-600"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
