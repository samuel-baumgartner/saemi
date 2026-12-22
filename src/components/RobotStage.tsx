"use client";

import { useEffect, useRef } from "react";
import build from "@/data/robot-build.json";
import { callouts, robotStages } from "@/data/robotStages";

const LAST = build.frames - 1;
const CONCURRENCY = 6;
// Compressed frames all stay in memory (a few MB); only this many are kept decoded.
const DECODED_LIMIT = 26;

const frameUrl = (size: number, frame: number) => `/robot/build-${size}/${String(frame).padStart(3, "0")}.webp`;

/** Coarse frames first, so an early scroll already has something close to show. */
function loadOrder() {
  const seen = new Set<number>();
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i <= LAST; i += step) seen.add(i);
  seen.add(LAST);
  return [...seen];
}

export default function RobotStage() {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = root.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!stage || !canvas || !ctx) return;

    const size = window.innerWidth <= 820 ? 720 : 1200;
    canvas.width = canvas.height = size;

    const labels = [...stage.querySelectorAll<HTMLElement>("[data-callout]")];
    const lines = [...stage.querySelectorAll<SVGGElement>("[data-line]")];
    const captions = [...stage.querySelectorAll<HTMLElement>("[data-stage]")];
    const count = stage.querySelector<HTMLElement>("[data-count]")!;
    const bar = stage.querySelector<HTMLElement>("[data-bar]")!;
    const sections = [...document.querySelectorAll<HTMLElement>("[data-build-step]")];

    const blobs: (Blob | undefined)[] = [];
    const decoded = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    const abort = new AbortController();
    let disposed = false;
    let raf: number | undefined;
    let centres: number[] = [];
    let frameLeft = 0;
    let frameSide = 1;
    let current = 0;
    let painted = -1;
    let annotated = -1;
    let activeStage = -1;

    function measure() {
      const frameBox = canvas!.getBoundingClientRect();
      frameLeft = frameBox.left;
      frameSide = frameBox.width;
      annotated = -1;
      centres = sections.map(section => {
        const box = section.getBoundingClientRect();
        return box.top + window.scrollY + box.height / 2;
      });
      schedule();
    }

    function target() {
      if (!centres.length) return { frame: 0, stage: 0 };
      // On phones the stage covers the top of the screen, so text is read lower down.
      const line = window.scrollY + window.innerHeight * (window.innerWidth <= 820 ? 0.74 : 0.5);
      let nearest = 0;
      centres.forEach((centre, index) => { if (Math.abs(centre - line) < Math.abs(centres[nearest] - line)) nearest = index; });
      let position: number = robotStages[robotStages.length - 1].at;
      if (line <= centres[0]) position = 0;
      else for (let i = 1; i < centres.length; i++) {
        if (line <= centres[i]) {
          const t = (line - centres[i - 1]) / (centres[i] - centres[i - 1]);
          position = robotStages[i - 1].at + t * (robotStages[i].at - robotStages[i - 1].at);
          break;
        }
      }
      return { frame: position * LAST, stage: nearest };
    }

    function decode(frame: number) {
      const blob = blobs[frame];
      if (!blob || decoded.has(frame) || decoding.has(frame)) return;
      decoding.add(frame);
      createImageBitmap(blob).then(bitmap => {
        decoding.delete(frame);
        if (disposed) return bitmap.close();
        decoded.set(frame, bitmap);
        if (decoded.size > DECODED_LIMIT) {
          const furthest = [...decoded.keys()].sort((a, b) => Math.abs(b - current) - Math.abs(a - current))[0];
          decoded.get(furthest)?.close();
          decoded.delete(furthest);
        }
        schedule();
      }).catch(() => { decoding.delete(frame); blobs[frame] = undefined; });
    }

    function nearestWith(frame: number, has: (index: number) => boolean) {
      for (let distance = 0; distance <= LAST; distance++) {
        if (has(frame - distance)) return frame - distance;
        if (has(frame + distance)) return frame + distance;
      }
      return -1;
    }

    function annotate(frame: number, activeIndex: number) {
      if (frame !== annotated) {
        annotated = frame;
        callouts.forEach((item, index) => {
          const [x, y] = build.anchors[item.part as keyof typeof build.anchors][frame];
          const on = frame >= item.from && frame <= item.to;
          labels[index].classList.toggle("is-on", on);
          lines[index].classList.toggle("is-on", on);
          if (!on) return;
          const [ax, ay, ly] = [x * 100, y * 100, y * 100 + item.dy];
          let lx = ax + item.dx;
          // Phones have no room beside the frame: turn labels near the edges inwards.
          const phone = window.innerWidth <= 820;
          const left = phone ? lx > 60 : item.dx < 0;
          if (phone) lx = Math.max(3, Math.min(97, lx));
          else if (!left) {
            const overflow = frameLeft + lx / 100 * frameSide + labels[index].offsetWidth + 6 - (document.documentElement.clientWidth - 10);
            if (overflow > 0) lx -= overflow / frameSide * 100;
          }
          labels[index].classList.toggle("is-left", left);
          const line = lines[index].firstElementChild!;
          line.setAttribute("d", `M${ax} ${ay}L${lx} ${ly}`);
          const dot = lines[index].lastElementChild!;
          dot.setAttribute("cx", String(ax));
          dot.setAttribute("cy", String(ay));
          labels[index].style.left = `${lx}%`;
          labels[index].style.top = `${ly}%`;
        });
        count.textContent = String(build.placed[frame]);
        bar.style.transform = `scaleX(${build.placed[frame] / build.total})`;
      }
      if (activeIndex !== activeStage) {
        activeStage = activeIndex;
        captions.forEach((caption, index) => caption.classList.toggle("is-on", index === activeIndex));
      }
    }

    function tick() {
      raf = undefined;
      if (disposed) return;
      const goal = target();
      const gap = goal.frame - current;
      // A short ease keeps wheel steps smooth without lagging behind the text.
      current = Math.abs(gap) < 0.15 ? goal.frame : current + gap * 0.2;
      const frame = Math.max(0, Math.min(LAST, Math.round(current)));
      for (const offset of [0, 1, -1, 2, -2, 3, -3, 4]) decode(frame + offset);
      const loaded = nearestWith(frame, index => !!blobs[index]);
      if (loaded >= 0) decode(loaded);
      const shown = nearestWith(frame, index => decoded.has(index));
      if (shown >= 0 && shown !== painted) {
        ctx!.clearRect(0, 0, size, size);
        ctx!.drawImage(decoded.get(shown)!, 0, 0, size, size);
        painted = shown;
        stage!.classList.add("is-live");
      }
      annotate(frame, goal.stage);
      if (Math.abs(goal.frame - current) > 0.01) schedule();
    }

    function schedule() {
      if (!disposed && raf === undefined) raf = requestAnimationFrame(tick);
    }

    async function load() {
      const queue = loadOrder();
      await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
        while (!disposed && queue.length) {
          const frame = queue.shift()!;
          try {
            const response = await fetch(frameUrl(size, frame), { signal: abort.signal });
            if (response.ok) { blobs[frame] = await response.blob(); schedule(); }
          } catch { /* A missing frame falls back to its nearest neighbour. */ }
        }
      }));
    }

    const observer = new ResizeObserver(measure);
    sections.forEach(section => observer.observe(section));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    void load();

    return () => {
      disposed = true;
      abort.abort();
      if (raf !== undefined) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      decoded.forEach(bitmap => bitmap.close());
    };
  }, []);

  return (
    <div ref={root} className="robot-stage" id="robot">
      <div className="robot-frame">
        <img className="robot-poster" src={frameUrl(1200, 0)} srcSet={`${frameUrl(720, 0)} 720w, ${frameUrl(1200, 0)} 1200w`} sizes="(max-width: 820px) 720px, 1200px" width={1200} height={1200} alt="Render of a spherical robot: a clear ball full of motors and gears, resting on two white jointed arms" fetchPriority="high" />
        <canvas ref={canvasRef} width={1200} height={1200} aria-hidden="true" />
        <svg className="robot-lines" viewBox="0 0 100 100" aria-hidden="true">
          {callouts.map((item, index) => (
            <g key={index} data-line className={item.minor ? " is-minor" : undefined}><path /><circle r=".55" /></g>
          ))}
        </svg>
        <div aria-hidden="true">
          {callouts.map((item, index) => (
            <span key={index} data-callout className={`robot-label${item.minor ? " is-minor" : ""}`}>{item.label}</span>
          ))}
        </div>
      </div>
      <div className="robot-caption">
        <div className="robot-count"><span><b data-count>{build.total}</b> / {build.total}</span><span>parts in place</span><i><i data-bar /></i></div>
        <div className="robot-captions">
          {robotStages.map((item, index) => (
            <p key={item.id} data-stage className={index === 0 ? "is-on" : undefined}><strong>{item.title}</strong> {item.text}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
