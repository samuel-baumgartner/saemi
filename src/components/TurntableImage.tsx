"use client";

import { useEffect, useRef } from "react";

const COLUMNS = 8;
const FRAMES = 48;
const CELL = 480;
const GLIDE_MS = 120;

/** Robot preview that turns with the pointer, or with the scroll position on touch screens. */
export default function TurntableImage({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    const card = element?.closest("article");
    const canvas = element?.querySelector("canvas");
    const ctx = canvas?.getContext("2d");
    if (!element || !card || !canvas || !ctx) return;
    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    let sheet: ImageBitmap | undefined;
    let request: AbortController | undefined;
    let raf: number | undefined;
    let lastTime = 0;
    let goal = (FRAMES - 1) / 2;
    let current = goal;

    async function start() {
      if (request) return;
      const { signal } = request = new AbortController();
      try {
        const response = await fetch(`/robot/turntable${darkQuery.matches ? "-dark" : ""}.webp`, { signal });
        if (!response.ok) return;
        // Decoded in the background; an <img> drawn to a canvas would block scrolling for about 100 ms.
        const bitmap = await createImageBitmap(await response.blob());
        if (signal.aborted) return bitmap.close();
        sheet = bitmap;
        draw();
        element!.classList.add("is-turning");
      } catch { /* The still picture stays. */ }
    }
    function stop() {
      request?.abort();
      request = undefined;
      sheet?.close();
      sheet = undefined;
      element!.classList.remove("is-turning");
    }
    function restart() {
      stop();
      void start();
    }
    function cell(frame: number, alpha: number) {
      ctx!.globalAlpha = alpha;
      ctx!.drawImage(sheet!, frame % COLUMNS * CELL, Math.floor(frame / COLUMNS) * CELL, CELL, CELL, 0, 0, CELL, CELL);
    }
    function draw() {
      if (!sheet) return;
      const before = Math.floor(current);
      cell(before, 1);
      if (current > before) cell(before + 1, current - before);
    }
    function tick(time: number) {
      raf = undefined;
      const elapsed = lastTime ? Math.min(50, time - lastTime) : 16;
      const gap = goal - current;
      current = Math.abs(gap) < 0.03 ? goal : current + gap * (1 - Math.exp(-elapsed / GLIDE_MS));
      draw();
      if (current !== goal) { lastTime = time; raf = requestAnimationFrame(tick); } else lastTime = 0;
    }
    function show(fraction: number) {
      goal = Math.round(Math.max(0, Math.min(1, fraction)) * (FRAMES - 1));
      raf ??= requestAnimationFrame(tick);
    }
    function onPointer(event: PointerEvent) {
      const box = card!.getBoundingClientRect();
      void start();
      show(1 - (event.clientX - box.left) / box.width);
    }
    function onScroll() {
      const box = element!.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) return;
      void start();
      show((box.top + box.height) / (window.innerHeight + box.height));
    }

    const hover = window.matchMedia("(hover: hover)").matches;
    if (hover) card.addEventListener("pointermove", onPointer);
    else window.addEventListener("scroll", onScroll, { passive: true });
    darkQuery.addEventListener("change", restart);
    return () => {
      stop();
      if (raf !== undefined) cancelAnimationFrame(raf);
      card.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      darkQuery.removeEventListener("change", restart);
    };
  }, []);

  return (
    <div ref={ref} className="turntable">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcSet="/robot/card-dark.webp" />
        <img src="/robot/card.webp" alt={alt} width={720} height={720} loading="lazy" />
      </picture>
      <canvas width={CELL} height={CELL} aria-hidden="true" />
    </div>
  );
}
