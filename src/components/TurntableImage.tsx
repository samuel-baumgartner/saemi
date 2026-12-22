"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

const COLUMNS = 6;
const FRAMES = 24;

/** Robot preview that turns with the pointer, or with the scroll position on touch screens. */
export default function TurntableImage({ alt }: { alt: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    const card = element?.closest("article");
    if (!element || !card) return;
    const sheet = element.querySelector<HTMLElement>("[data-sheet]")!;
    let loading = false;
    let disposed = false;

    function start() {
      if (loading) return;
      loading = true;
      const image = new window.Image();
      image.onload = () => {
        if (disposed) return;
        sheet.style.backgroundImage = `url(${image.src})`;
        element!.classList.add("is-turning");
      };
      image.src = "/robot/turntable.webp";
    }
    function show(fraction: number) {
      const frame = Math.max(0, Math.min(FRAMES - 1, Math.floor(fraction * FRAMES)));
      const column = frame % COLUMNS;
      const row = Math.floor(frame / COLUMNS);
      sheet.style.backgroundPosition = `${column / (COLUMNS - 1) * 100}% ${row / (FRAMES / COLUMNS - 1) * 100}%`;
    }
    function onPointer(event: PointerEvent) {
      const box = card!.getBoundingClientRect();
      start();
      show(1 - (event.clientX - box.left) / box.width);
    }
    function onScroll() {
      const box = element!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      start();
      show((box.top + box.height) / (window.innerHeight + box.height));
    }

    show(0.5);
    if (window.matchMedia("(hover: hover)").matches) card.addEventListener("pointermove", onPointer);
    else window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      disposed = true;
      card.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      element.classList.remove("is-turning");
    };
  }, []);

  return (
    <div ref={ref} className="turntable">
      <Image src="/robot/card.webp" alt={alt} width={640} height={640} sizes="(max-width: 820px) 90vw, 560px" />
      <div data-sheet aria-hidden="true" />
    </div>
  );
}
