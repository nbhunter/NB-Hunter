"use client";

import { useEffect } from "react";

/**
 * Discourages casual copying of the site's text and pictures.
 *
 * Honest note: anything a browser can render can be captured — screenshots,
 * view-source, or simply turning JavaScript off. This raises the effort for a
 * casual visitor (no right-click, no Ctrl+C, no drag-and-drop, no selection),
 * which is what was asked for, but it is not DRM. Real protection is keeping
 * nothing sensitive in the HTML in the first place.
 */
export default function CopyGuard() {
  useEffect(() => {
    const allowed = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest(
          "input, textarea, select, [contenteditable='true'], .allow-copy, .allow-copy *"
        )
      );
    };

    const onCopy = (event: ClipboardEvent) => {
      if (allowed(event.target)) return;
      const selection = window.getSelection()?.toString().trim() ?? "";
      event.preventDefault();
      if (selection) {
        navigator.clipboard?.writeText("Text © NB Hunter — nbhunter.dpdns.org").catch(() => {});
      }
    };

    const onContextMenu = (event: MouseEvent) => {
      if (allowed(event.target)) return;
      event.preventDefault();
    };

    const onSelectStart = (event: Event) => {
      if (allowed(event.target)) return;
      event.preventDefault();
    };

    const onDragStart = (event: DragEvent) => {
      if (allowed(event.target)) return;
      event.preventDefault();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const meta = event.ctrlKey || event.metaKey;
      if (!meta) return;
      const key = event.key.toLowerCase();
      if (allowed(event.target) && (key === "c" || key === "x" || key === "a")) return;
      if (key === "c" || key === "x" || key === "a" || key === "s" || key === "p") {
        event.preventDefault();
      }
    };

    document.addEventListener("copy", onCopy);
    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("selectstart", onSelectStart);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("selectstart", onSelectStart);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
