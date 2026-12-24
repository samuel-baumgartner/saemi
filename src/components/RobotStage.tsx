"use client";

import { useEffect, useRef } from "react";
import build from "@/data/robot-build.json";
import { callouts, robotStages } from "@/data/robotStages";

const LAST = build.frames - 1;
const CONCURRENCY = 8;
const PHONE = "(max-width: 820px)";
// Share of the screen that the pinned robot covers on phones; matches .robot-stage in globals.css.
const PHONE_STAGE = 0.46;
// Stiffness of the glide towards the scroll position (1/s). Soft enough to hide wheel steps.
const STIFFNESS = 18;
// Fastest playback in frames per second. A hard flick plays as a quick film instead of skipping ahead.
const MAX_SPEED = 240;
// Above this speed the part labels are hidden, because they would only flicker.
const LABEL_SPEED = 70;
// Frames up to this far apart may be blended into one picture.
const MAX_SPAN = 4;
const DECODERS = 6;

const frameUrl = (size: number, frame: number, dark = false) => `/robot/build-${size}${dark ? "-dark" : ""}/${String(frame).padStart(3, "0")}.webp`;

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

    const phoneQuery = window.matchMedia(PHONE);
    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const size = phoneQuery.matches ? 720 : 1080;
    // Decoded frames are large (2 or 5 MB each), so only a window around the current one is kept.
    const ahead = phoneQuery.matches ? 20 : 16;
    const behind = 5;
    canvas.width = canvas.height = size;

    const labels = [...stage.querySelectorAll<HTMLElement>("[data-callout]")];
    const lines = [...stage.querySelectorAll<SVGGElement>("[data-line]")];
    const captions = [...stage.querySelectorAll<HTMLElement>("[data-stage]")];
    const count = stage.querySelector<HTMLElement>("[data-count]")!;
    const bar = stage.querySelector<HTMLElement>("[data-bar]")!;
    const sections = [...document.querySelectorAll<HTMLElement>("[data-build-step]")];

    let blobs: (Blob | undefined)[] = [];
    const decoded = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    let abort = new AbortController();
    let disposed = false;
    let raf: number | undefined;
    let lastTime = 0;
    let centres: number[] = [];
    let readingLine = 0;
    let frameLeft = 0;
    let frameSide = 1;
    let current = 0;
    let speed = 0;
    let direction = 1;
    let paintedPair = "";
    let annotated = -1;
    let labelled = true;
    let activeStage = -1;

    function measure() {
      const frameBox = canvas!.getBoundingClientRect();
      frameLeft = frameBox.left;
      frameSide = frameBox.width;
      annotated = -1;
      // Derived from the stage height (svh), because innerHeight jumps when a phone hides its address bar.
      const height = stage!.offsetHeight;
      readingLine = phoneQuery.matches ? height + (height / PHONE_STAGE - height) * 0.5 : height * 0.5;
      centres = sections.map(section => {
        const box = section.getBoundingClientRect();
        return box.top + window.scrollY + box.height / 2;
      });
      schedule();
    }

    function target() {
      if (!centres.length) return { frame: 0, stage: 0 };
      const line = window.scrollY + readingLine;
      let nearest = 0;
      centres.forEach((centre, index) => { if (Math.abs(centre - line) < Math.abs(centres[nearest] - line)) nearest = index; });
      let position: number = robotStages[robotStages.length - 1].at;
      // The first step is centred before any scrolling, so the build starts at the top of the page.
      const first = Math.max(centres[0], readingLine);
      if (line <= first) position = 0;
      else for (let i = 1; i < centres.length; i++) {
        if (line <= centres[i]) {
          const from = i === 1 ? first : centres[i - 1];
          const t = (line - from) / (centres[i] - from);
          position = robotStages[i - 1].at + t * (robotStages[i].at - robotStages[i - 1].at);
          break;
        }
      }
      return { frame: Math.round(position * LAST), stage: nearest };
    }

    function decode(frame: number) {
      const blob = blobs[frame];
      if (!blob || decoded.has(frame) || decoding.has(frame) || decoding.size >= DECODERS) return;
      const { signal } = abort;
      decoding.add(frame);
      createImageBitmap(blob).then(bitmap => {
        if (disposed || signal.aborted) return bitmap.close();
        decoding.delete(frame);
        decoded.set(frame, bitmap);
        for (const [key, old] of decoded) {
          const distance = (key - current) * direction;
          if (distance > ahead + MAX_SPAN || distance < -behind - MAX_SPAN) { old.close(); decoded.delete(key); }
        }
        schedule();
      }).catch(() => { if (!signal.aborted) { decoding.delete(frame); blobs[frame] = undefined; } });
    }

    function nearestWith(frame: number, has: (index: number) => boolean) {
      for (let distance = 0; distance <= LAST; distance++) {
        if (has(frame - distance)) return frame - distance;
        if (has(frame + distance)) return frame + distance;
      }
      return -1;
    }

    /** The closest available frames on both sides of a position. */
    function around(position: number, has: (index: number) => boolean) {
      let low = Math.floor(position);
      let high = Math.ceil(position);
      while (low >= 0 && !has(low)) low--;
      while (high <= LAST && !has(high)) high++;
      return [low, high];
    }

    const isDecoded = (index: number) => decoded.has(index);
    const isLoaded = (index: number) => !!blobs[index];

    function ready(position: number) {
      const [low, high] = around(position, isDecoded);
      if (low >= 0 && high <= LAST && high - low <= MAX_SPAN) return true;
      // While the page is still loading, make do with the frames that have arrived.
      return around(position, isLoaded).every(index => index < 0 || index > LAST || decoded.has(index));
    }

    /** Decodes what the coming moments need: every second frame when moving fast, then the rest. */
    function prepare(next: number) {
      around(next, isLoaded).forEach(decode);
      const step = Math.abs(speed) > 90 ? 2 : 1;
      const base = Math.round(next / step) * step;
      for (let offset = 0; offset <= ahead; offset += step) decode(base + offset * direction);
      if (step === 1) for (let offset = 1; offset <= behind; offset++) decode(base - offset * direction);
    }

    function paint() {
      const [low, high] = around(current, isDecoded);
      const blend = low >= 0 && high <= LAST && high - low <= MAX_SPAN;
      const shown = blend ? low : nearestWith(Math.round(current), isDecoded);
      if (shown < 0) return;
      const mix = blend && high > low ? (current - low) / (high - low) : 0;
      const pair = `${shown} ${high} ${mix}`;
      if (pair === paintedPair) return;
      paintedPair = pair;
      // Blend the two neighbouring frames, so the picture moves smoothly between them.
      ctx!.globalAlpha = 1;
      ctx!.drawImage(decoded.get(shown)!, 0, 0, size, size);
      if (mix > 0) {
        ctx!.globalAlpha = mix;
        ctx!.drawImage(decoded.get(high)!, 0, 0, size, size);
      }
      stage!.classList.add("is-live");
    }

    function annotate(activeIndex: number) {
      const labelsOn = Math.abs(speed) < LABEL_SPEED;
      if (current !== annotated || labelsOn !== labelled) {
        annotated = current;
        labelled = labelsOn;
        const frame = Math.round(current);
        const before = Math.floor(current);
        const after = Math.min(LAST, before + 1);
        const mix = current - before;
        const phone = phoneQuery.matches;
        callouts.forEach((item, index) => {
          const on = labelsOn && frame >= item.from && frame <= item.to;
          labels[index].classList.toggle("is-on", on);
          lines[index].classList.toggle("is-on", on);
          if (!on) return;
          const track = build.anchors[item.part as keyof typeof build.anchors];
          const [x, y] = [0, 1].map(axis => track[before][axis] + (track[after][axis] - track[before][axis]) * mix);
          const [ax, ay, ly] = [x * 100, y * 100, y * 100 + item.dy];
          let lx = ax + item.dx;
          // Phones have no room beside the frame: turn labels near the edges inwards.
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

    function tick(time: number) {
      raf = undefined;
      if (disposed) return;
      const elapsed = (lastTime ? Math.min(34, time - lastTime) : 16) / 1000;
      const goal = target();
      // A critically damped spring: starts and stops softly, moves alike on 60 Hz and 120 Hz screens,
      // and never exceeds MAX_SPEED because the distance it can see is limited.
      const sight = 2 * MAX_SPEED / STIFFNESS;
      const gap = Math.max(-sight, Math.min(sight, current - goal.frame));
      const pull = (speed + STIFFNESS * gap) * elapsed;
      const decay = Math.exp(-STIFFNESS * elapsed);
      speed = (speed - STIFFNESS * pull) * decay;
      let next = Math.max(0, Math.min(LAST, current - gap + (gap + pull) * decay));
      if (Math.abs(next - goal.frame) < 0.04 && Math.abs(speed) < 2) { next = goal.frame; speed = 0; }
      if (next !== current) direction = Math.sign(next - current);
      prepare(next);
      // Wait a moment for a picture that is still being decoded instead of skipping over it.
      if (ready(next)) current = next;
      paint();
      annotate(goal.stage);
      if (goal.frame !== current || speed) { lastTime = time; schedule(); } else lastTime = 0;
    }

    function schedule() {
      if (!disposed && raf === undefined) raf = requestAnimationFrame(tick);
    }

    async function load() {
      const { signal } = abort;
      const dark = darkQuery.matches;
      const store = blobs;
      const queue = loadOrder();
      await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
        while (!signal.aborted && queue.length) {
          // Frames around the current position come first; the rest fills in behind.
          const near = queue.findIndex(frame => Math.abs(frame - current) <= 8);
          const frame = queue.splice(Math.max(0, near), 1)[0];
          try {
            const response = await fetch(frameUrl(size, frame, dark), { signal });
            if (response.ok) { store[frame] = await response.blob(); schedule(); }
          } catch { /* A missing frame falls back to its nearest neighbour. */ }
        }
      }));
    }

    function reload() {
      abort.abort();
      abort = new AbortController();
      blobs = [];
      decoded.forEach(bitmap => bitmap.close());
      decoded.clear();
      decoding.clear();
      paintedPair = "";
      stage!.classList.remove("is-live");
      void load();
    }

    const observer = new ResizeObserver(measure);
    sections.forEach(section => observer.observe(section));
    observer.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    darkQuery.addEventListener("change", reload);
    measure();
    void load();

    return () => {
      disposed = true;
      abort.abort();
      if (raf !== undefined) cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      darkQuery.removeEventListener("change", reload);
      decoded.forEach(bitmap => bitmap.close());
    };
  }, []);

  return (
    <div ref={root} className="robot-stage" id="robot">
      <div className="robot-frame">
        <picture>
          <source media={`(prefers-color-scheme: dark) and ${PHONE}`} srcSet={frameUrl(720, 0, true)} />
          <source media="(prefers-color-scheme: dark)" srcSet={frameUrl(1080, 0, true)} />
          <source media={PHONE} srcSet={frameUrl(720, 0)} />
          <img className="robot-poster" src={frameUrl(1080, 0)} width={1080} height={1080} alt="Render of a spherical robot: a clear ball full of motors and gears, resting on two white jointed arms" fetchPriority="high" />
        </picture>
        <canvas ref={canvasRef} width={1080} height={1080} aria-hidden="true" />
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
