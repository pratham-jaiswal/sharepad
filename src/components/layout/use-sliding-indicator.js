"use client";

import { useEffect, useRef } from "react";

export function useSlidingIndicator(activeSelector, activeKey) {
  const containerRef = useRef(null);
  const indicatorRef = useRef(null);
  const positionedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    if (!container || !indicator) return;

    function updatePosition() {
      const active = container.querySelector(activeSelector);
      if (!active || active.getClientRects().length === 0) {
        indicator.style.opacity = "0";
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      if (!positionedRef.current) indicator.style.transition = "none";
      indicator.style.width = `${activeRect.width}px`;
      indicator.style.height = `${activeRect.height}px`;
      indicator.style.transform = `translate3d(${activeRect.left - containerRect.left - container.clientLeft}px, ${activeRect.top - containerRect.top - container.clientTop}px, 0)`;
      indicator.style.opacity = "1";

      if (!positionedRef.current) {
        positionedRef.current = true;
        requestAnimationFrame(() => {
          if (indicatorRef.current === indicator) indicator.style.transition = "";
        });
      }
    }

    updatePosition();
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updatePosition);
    resizeObserver?.observe(container);
    window.addEventListener("resize", updatePosition);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updatePosition);
    };
  }, [activeKey, activeSelector]);

  return { containerRef, indicatorRef };
}
