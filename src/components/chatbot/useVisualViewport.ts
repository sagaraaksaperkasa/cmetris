"use client";

import { useEffect, useState } from "react";

type VisualViewportState = {
  height: number;
  offsetTop: number;
};

export function useVisualViewport(enabled: boolean): VisualViewportState | null {
  const [viewport, setViewport] = useState<VisualViewportState | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const visualViewport = window.visualViewport;
    if (!visualViewport) {
      return;
    }

    let frameId: number | null = null;
    const updateViewport = () => {
      frameId = null;
      setViewport({
        height: Math.min(visualViewport.height, window.innerHeight),
        offsetTop: visualViewport.offsetTop,
      });
    };
    const scheduleUpdate = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateViewport);
      }
    };

    scheduleUpdate();
    visualViewport.addEventListener("resize", scheduleUpdate);
    visualViewport.addEventListener("scroll", scheduleUpdate);
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("orientationchange", scheduleUpdate);

    return () => {
      visualViewport.removeEventListener("resize", scheduleUpdate);
      visualViewport.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("orientationchange", scheduleUpdate);
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [enabled]);

  return enabled ? viewport : null;
}
