"use client";

import { useEffect, useState } from "react";

export type ChatLayoutMode = "sheet" | "floating";

export function useChatLayoutMode(): ChatLayoutMode {
  const [mode, setMode] = useState<ChatLayoutMode>(() => {
    if (typeof window === "undefined") {
      return "floating";
    }

    return window.matchMedia("(max-width: 767px), (max-height: 520px)").matches
      ? "sheet"
      : "floating";
  });

  useEffect(() => {
    const narrowViewport = window.matchMedia("(max-width: 767px)");
    const shortViewport = window.matchMedia("(max-height: 520px)");
    const updateMode = () => {
      setMode(narrowViewport.matches || shortViewport.matches ? "sheet" : "floating");
    };

    updateMode();
    if (typeof narrowViewport.addEventListener === "function") {
      narrowViewport.addEventListener("change", updateMode);
      shortViewport.addEventListener("change", updateMode);
    } else {
      narrowViewport.addListener(updateMode);
      shortViewport.addListener(updateMode);
    }

    return () => {
      if (typeof narrowViewport.removeEventListener === "function") {
        narrowViewport.removeEventListener("change", updateMode);
        shortViewport.removeEventListener("change", updateMode);
      } else {
        narrowViewport.removeListener(updateMode);
        shortViewport.removeListener(updateMode);
      }
    };
  }, []);

  return mode;
}
