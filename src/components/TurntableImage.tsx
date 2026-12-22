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
    let sheet: HTMLImageElement | undefined;
    let ready = false;
    let disposed = false;
    let raf: number | undefined;
    let lastTime = 0;
    let goal = (FRAMES - 1) / 2;
    let current = goal;

    function start() {
      if (sheet) return;
      const image = sheet = new window.Image();
      image.src = `/robot/turntable${darkQuery.matches ? "-dark" : ""}.webp`;
      image.decode().then(() => {
        if (disposed || sheet !== image) return;
        ready = true;
        draw();
        element!.classList.add("is-turning");
      }).catch(() => { /* The still picture stays. */ });
    }
    function restart() {
      sheet = undefined;
      ready = false;
      element!.classList.remove("is-turning");
      start();
    }
    function cell(frame: number, alpha: number) {
      ctx!.globalAlpha = alpha;
      ctx!.drawImage(sheet!, frame % COLUMNS * CELL, Math.floor(frame / COLUMNS) * CELL, CELL, CELL, 0, 0, CELL, CELL);
    }
    function draw() {
      if (!ready) return;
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
      start();
      show(1 - (event.clientX - box.left) / box.width);
    }
    function onScroll() {
      const box = element!.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) return;
      start();
      show((box.top + box.height) / (window.innerHeight + box.height));
    }

    const hover = window.matchMedia("(hover: hover)").matches;
    if (hover) card.addEventListener("pointermove", onPointer);
    else window.addEventListener("scroll", onScroll, { passive: true });
    darkQuery.addEventListener("change", restart);
    return () => {
      disposed = true;
      if (raf !== undefined) cancelAnimationFrame(raf);
      card.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      darkQuery.removeEventListener("change", restart);
      element.classList.remove("is-turning");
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
