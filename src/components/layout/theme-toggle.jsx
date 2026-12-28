"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";

const TRANSITION_MS = 1450;

export function ThemeToggle({ initialTheme = "system" }) {
  const [isDark, setIsDark] = useState(initialTheme === "dark");
  const [isAnimating, setIsAnimating] = useState(false);
  const busy = useRef(false);
  const userSelected = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => {
      const dark = root.dataset.theme === "dark";
      setIsDark(dark);
    };
    syncTheme();

    if (initialTheme !== "system") return;
    const preference = window.matchMedia("(prefers-color-scheme: dark)");
    const onPreferenceChange = (event) => {
      if (userSelected.current || busy.current) return;
      const next = event.matches ? "dark" : "light";
      setIsDark(event.matches);
      root.dataset.theme = next;
    };
    preference.addEventListener("change", onPreferenceChange);
    return () => preference.removeEventListener("change", onPreferenceChange);
  }, [initialTheme]);

  async function runTransition(request) {
    const root = document.documentElement;
    const next = request.theme;
    const radius = Math.hypot(
      Math.max(request.x, window.innerWidth - request.x),
      Math.max(request.y, window.innerHeight - request.y),
    );
    const inkPath = document.getElementById("sharepad-ink-path");

    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      root.dataset.theme = next;
      document.cookie = `sharepad_theme=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
      setIsDark(next === "dark");
      return;
    }

    busy.current = true;
    setIsAnimating(true);
    inkPath.setAttribute("d", "");
    root.style.setProperty("--sharepad-ink-duration", `${TRANSITION_MS}ms`);
    root.style.setProperty("--sharepad-ink-clip", "url(#sharepad-ink-clip)");

    try {
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          root.dataset.theme = next;
          document.cookie = `sharepad_theme=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
          setIsDark(next === "dark");
        });
      });
      await transition.ready;
      const start = performance.now();
      await new Promise((resolve) => {
        function frame(now) {
          const progress = Math.min(1, (now - start) / TRANSITION_MS);
          const eased = progress < 0.5
            ? 4 * progress ** 3
            : 1 - ((-2 * progress + 2) ** 3) / 2;
          const edgeRadius = radius * (1.55 + 0.055 * Math.sin(progress * Math.PI * 3)) * eased;
          const points = Array.from({ length: 120 }, (_, index) => {
            const angle = (index / 120) * Math.PI * 2;
            const grain = 1 + request.shape.reduce((sum, wave) => sum + wave.amplitude * Math.sin(
              angle * wave.frequency + wave.phase + progress * wave.speed,
            ), 0);
            const x = request.x + Math.cos(angle) * edgeRadius * grain;
            const y = request.y + Math.sin(angle) * edgeRadius * grain;
            return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
          });
          const drops = request.splashes.map((splash) => {
            const distance = radius * 1.32 * splash.distance * eased;
            const centerX = request.x + Math.cos(splash.angle) * distance;
            const centerY = request.y + Math.sin(splash.angle) * distance;
            const size = Math.max(2, radius * splash.size * eased);
            const points = Array.from({ length: 13 }, (_, index) => {
              const angle = (index / 13) * Math.PI * 2;
              const wobble = 0.78 + splash.wiggle[index % splash.wiggle.length]
                + 0.1 * Math.sin(angle * 3 + progress * Math.PI * 3 + splash.angle);
              const x = centerX + Math.cos(angle) * size * wobble;
              const y = centerY + Math.sin(angle) * size * wobble;
              return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
            });
            return `${points.join(" ")} Z`;
          });
          inkPath.setAttribute("d", `${points.join(" ")} Z ${drops.join(" ")}`);
          if (progress < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
      await transition.finished;
    } catch {
      root.dataset.theme = next;
    } finally {
      root.style.removeProperty("--sharepad-ink-clip");
      root.style.removeProperty("--sharepad-ink-duration");
      busy.current = false;
      setIsAnimating(false);
    }
  }

  function toggle(event) {
    if (busy.current) return;

    const rect = event.currentTarget.getBoundingClientRect();
    userSelected.current = true;
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const splashCount = 2 + Math.floor(Math.random() * 6);
    void runTransition({
      theme: next,
      x: event.detail ? event.clientX : rect.left + rect.width / 2,
      y: event.detail ? event.clientY : rect.top + rect.height / 2,
      seed: Math.floor(Math.random() * 1000),
      shape: Array.from({ length: 5 }, () => ({
        frequency: 3 + Math.floor(Math.random() * 13),
        amplitude: 0.035 + Math.random() * 0.045,
        phase: Math.random() * Math.PI * 2,
        speed: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 7),
      })),
      splashes: Array.from({ length: splashCount }, () => ({
        angle: Math.random() * Math.PI * 2,
        distance: 1.16 + Math.random() * 0.34,
        size: 0.012 + Math.random() * 0.035,
        wiggle: Array.from({ length: 13 }, () => Math.random() * 0.65),
      })),
    });
  }

  return (
    <>
      <svg className="theme-ink-definitions" width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="sharepad-ink-clip" clipPathUnits="userSpaceOnUse">
            <path id="sharepad-ink-path" />
          </clipPath>
        </defs>
      </svg>
      <button
        type="button"
        className="theme-toggle"
        disabled={isAnimating}
        aria-busy={isAnimating}
        onClick={toggle}
        aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
        title={`Switch to ${isDark ? "light" : "dark"} theme`}
      >
        {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </button>
    </>
  );
}
