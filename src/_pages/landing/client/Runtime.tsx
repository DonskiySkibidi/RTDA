"use client";

import { useEffect } from "react";
import { anchors } from "./anchors";
import { headerShade } from "./header-shade";
import type { parallax } from "./parallax";

function connect(initial: boolean) {
  const life = new AbortController();
  const { signal } = life;
  const header = document.querySelector<HTMLElement>("#N")!;
  const hero = document.querySelector<HTMLElement>("#H")!;
  const mode = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const mark = anchors(header, signal, initial);
  const shade = headerShade(header);
  let layers: ReturnType<typeof parallax> | undefined;
  let generation = 0;
  let pending = 0;

  const entry = new AbortController();
  function finishIntro() {
    if (entry.signal.aborted) return;
    entry.abort();
    for (const animation of hero.getAnimations({ subtree: true })) {
      if (animation instanceof CSSAnimation && animation.animationName.startsWith("rise-")) {
        animation.finish();
      }
    }
  }
  if (!initial || location.hash || scrollY > 0 || mode.matches || document.hidden) finishIntro();
  else {
    for (const event of ["pointerdown", "keydown", "focusin", "hashchange"]) {
      window.addEventListener(event, finishIntro, { signal: entry.signal, capture: true });
    }
    hero.addEventListener(
      "animationend",
      (event) => {
        if (event.target instanceof HTMLAnchorElement) entry.abort();
      },
      { signal: entry.signal },
    );
  }

  function draw() {
    pending = 0;
    const bar = header.offsetHeight;
    mark();
    shade.update(scrollY > 0, mode.matches || document.hidden);
    if (!layers || mode.matches || document.hidden) return;
    try {
      layers.update(bar);
    } catch {
      layers.reset();
      layers = undefined;
    }
  }

  function schedule() {
    if (!pending && !signal.aborted) pending = requestAnimationFrame(draw);
  }

  function syncMotion() {
    const current = ++generation;
    layers?.reset();
    layers = undefined;
    shade.update(scrollY > 0, true);
    if (mode.matches || document.hidden) return;
    import("./parallax")
      .then(({ parallax }) => {
        if (current !== generation || signal.aborted) return;
        layers = parallax();
        schedule();
      })
      .catch(() => {
        /* Keep the native, stationary photographs. */
      });
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scrollY > 0) finishIntro();
      schedule();
    },
    { signal, passive: true },
  );
  window.addEventListener("resize", schedule, { signal });
  document.addEventListener("load", schedule, { signal, capture: true });
  document.addEventListener("error", schedule, { signal, capture: true });
  const reset = () => {
    finishIntro();
    syncMotion();
    schedule();
  };
  mode.addEventListener("change", reset, { signal });
  document.addEventListener("visibilitychange", reset, { signal });
  const observer = new ResizeObserver(schedule);
  for (const element of [header, ...document.querySelectorAll("main section, [data-parallax]")]) {
    observer.observe(element);
  }
  syncMotion();
  draw();

  return () => {
    life.abort();
    entry.abort();
    observer.disconnect();
    cancelAnimationFrame(pending);
    shade.dispose();
    layers?.reset();
  };
}

export function Runtime() {
  useEffect(() => {
    let dispose = connect(true);
    function restore(event: PageTransitionEvent) {
      if (event.persisted) dispose = connect(false);
    }
    const hide = () => dispose();
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    return () => {
      hide();
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  return null;
}
