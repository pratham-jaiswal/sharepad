"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { useSlidingIndicator } from "@/components/layout/use-sliding-indicator";

export function Navbar({ initialTheme = "system" }) {
  const pathname = usePathname();
  const moreRef = useRef(null);
  const moreTriggerRef = useRef(null);
  const [moreOpen, setMoreOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  const moreItems = [
    { href: "/terms", label: "Terms" },
    { href: "/privacy", label: "Privacy" },
    { href: "/source-code", label: "Source Code" },
  ];

  const isMoreActive = moreItems.some((item) => pathname === item.href);
  const { containerRef, indicatorRef } = useSlidingIndicator(
    ':scope > a[aria-current="page"], :scope > .nav-more > .nav-more-trigger[data-active="true"]',
    `${pathname}:${isMoreActive}`,
  );

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return;

    const handleClickOutside = (event) => {
      if (moreRef.current && !moreRef.current.contains(event.target)) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        moreTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [moreOpen]);

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link href="/" className="brand">
          <span className="brand-dot" />
          SharePad
        </Link>
        <nav
          className="nav"
          aria-label="Primary navigation"
          ref={containerRef}
        >
          <span
            ref={indicatorRef}
            className="nav-active-indicator"
            aria-hidden="true"
          />
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={isActive ? "active" : ""}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="nav-more" ref={moreRef}>
            <button
              ref={moreTriggerRef}
              type="button"
              className={`nav-more-trigger ${isMoreActive ? "active" : ""}`}
              data-active={isMoreActive ? "true" : undefined}
              aria-expanded={moreOpen}
              aria-controls="nav-more-items"
              onClick={(event) => {
                event.stopPropagation();
                setMoreOpen((open) => !open);
              }}
            >
              More
            </button>
            <div
              id="nav-more-items"
              className="nav-more-menu"
              hidden={!moreOpen}
            >
              {moreItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={isActive ? "active" : ""}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMoreOpen(false)}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
        <ThemeToggle initialTheme={initialTheme} />
      </div>
    </header>
  );
}
