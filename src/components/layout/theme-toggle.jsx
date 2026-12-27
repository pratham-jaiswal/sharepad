"use client";

import { useState } from "react";
import { useSlidingIndicator } from "@/components/layout/use-sliding-indicator";

export function ThemeToggle({ initialTheme = "system" }) {
  const [theme, setTheme] = useState(initialTheme);
  const { containerRef, indicatorRef } = useSlidingIndicator(
    'button[aria-pressed="true"]',
    theme,
  );

  function persistTheme(next) {
    const maxAge = 60 * 60 * 24 * 365;
    document.cookie = `sharepad_theme=${next}; path=/; max-age=${maxAge}; samesite=lax`;
  }

  function apply(next) {
    if (next === "system") {
      localStorage.setItem("theme", "system");
      persistTheme("system");
      const systemDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      document.documentElement.dataset.theme = systemDark ? "dark" : "light";
    } else {
      localStorage.setItem("theme", next);
      persistTheme(next);
      document.documentElement.dataset.theme = next;
    }
    setTheme(next);
  }

  return (
    <div
      className="theme-toggle"
      role="group"
      aria-label="Color theme"
      ref={containerRef}
    >
      <span
        ref={indicatorRef}
        className="theme-active-indicator"
        aria-hidden="true"
      />
      <button
        type="button"
        className={`theme-btn ${theme === "light" ? "active" : ""}`}
        onClick={() => apply("light")}
        aria-label="Light theme"
        aria-pressed={theme === "light"}
      >
        Light
      </button>
      <button
        type="button"
        className={`theme-btn ${theme === "dark" ? "active" : ""}`}
        onClick={() => apply("dark")}
        aria-label="Dark theme"
        aria-pressed={theme === "dark"}
      >
        Dark
      </button>
      <button
        type="button"
        className={`theme-btn ${theme === "system" ? "active" : ""}`}
        onClick={() => apply("system")}
        aria-label="Auto theme (system preference)"
        aria-pressed={theme === "system"}
      >
        Auto
      </button>
    </div>
  );
}
