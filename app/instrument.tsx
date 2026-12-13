"use client";

import { useEffect, useRef } from "react";

// Coordinates on Panoha's photograph, displayed in a 1280 × 960 viewBox.
// The local origin stays at the tip of the nozzle during rotation.
const contour = `M24 221Q24 201 43 200L89 216Q102 201 114 201L129 205L146 206L180 217Q192 211 205 214L297 247L307 249L347 263Q373 249 394 254L422 262L431 269L489 291Q501 289 519 297Q541 294 557 309L600 324Q610 321 644 335L661 346L741 375Q749 371 758 375L877 417Q883 419 889 438L903 443L923 447Q930 440 939 444L1085 496Q1095 511 1089 523L1142 542L1145 545L1160 550L1164 553L1197 566L1217 607L1214 616L1219 636L1190 695L1186 708L1172 728L1131 741L1074 723L1070 727L1015 706L1009 716L997 721L850 660L842 647L813 632L794 641L534 531L525 523L485 504Q466 505 453 491L431 480L424 474L362 448Q351 448 323 432Q305 419 297 397L251 376L231 370L162 339L143 317L119 307L95 294L91 287L86 286Q78 276 75 259L41 245Q24 238 24 221Z`;

function Gauge() {
  return (
    <svg className="gauge" viewBox="-320 -320 640 640" fill="none" stroke="currentColor">
      {Array.from({ length: 180 }, (_, i) =>
        <path key={i} d={i%15===0 ? "M0-309v23" : i%5===0 ? "M0-302v16" : "M0-295v9"} strokeWidth={i%15===0 ? 2 : 1} transform={`rotate(${i * 2})`} />
      )}
    </svg>
  );
}

function Spray() {
  return (
    <svg className="spray" viewBox="-300 0 600 270" fill="none">
      <defs>
        <linearGradient id="jet" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="265">
          <stop stopColor="#fffcdd"/><stop offset=".18" stopColor="#ffaf66"/>
          <stop offset=".55" stopColor="#ff5125"/><stop offset="1" stopColor="#ff4019" stopOpacity="0"/>
        </linearGradient>
      </defs>
      {[-62,-43,-21,0,21,43,62].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`} stroke="url(#jet)">
          <path d="M0 0 -18 264H18Z" fill="url(#jet)" stroke="none" opacity=".14"/>
          {Array.from({ length: 35 }, (_, i) =>
            <path key={i} d={`M0 0L${(i-17)*1.6} 265`} strokeWidth={1 + (i%3)*.35}
              strokeDasharray={`${i%5+1} ${i%7+4} 1 ${i%9+4}`} strokeDashoffset={i*19}
              opacity={1-Math.abs(i-17)/18} />
          )}
        </g>
      ))}
    </svg>
  );
}

function Nozzle() {
  return (
    <div className="shaft">
      <svg viewBox="0 0 1280 960" className="part">
        <defs><clipPath id="outline"><path d={contour}/></clipPath></defs>
        <image id="injector" width="1280" height="960" href="/bosch.jpg" clipPath="url(#outline)" />
      </svg>
    </div>
  );
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
function ease(n: number) {
  const x = clamp(n);
  return x*x*(3-2*x);
}

export default function Instrument() {
  const rig = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = rig.current!;
    const scene = node.parentElement!;
    const caption = scene.querySelector<HTMLElement>(".credit")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const img = new Image();
    img.onerror = () => scene.classList.add("no-image");
    img.src = "/bosch.jpg";
    let frame = 0;
    let last = -1;
    let range = 1;
    const paint = () => {
      frame = 0;
      const progress = clamp(window.scrollY / range);
      const p = reduced.matches ? Number(progress >= .5) : progress;
      if (p === last) return;
      last = p;
      const fade = ease((progress - .015) / .145);
      caption.style.setProperty("--caption", String(1 - fade));
      caption.inert = fade === 1;
      node.style.setProperty("--turn", String(ease((p-.025)/.77)));
      node.style.setProperty("--travel", String(p));
      node.style.setProperty("--fire", String(ease((p-.64)/.27)));
      node.classList.toggle("running", p > .8);
    };
    const update = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const measure = () => {
      range = scene.querySelector<HTMLElement>("#diagnostics")!.offsetTop;
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(scene);
    measure();
    window.addEventListener("scroll", update, { passive: true });
    reduced.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      reduced.removeEventListener("change", update);
      observer.disconnect();
      cancelAnimationFrame(frame);
      img.onerror = null;
    };
  }, []);
  return (
    <div className="rig" ref={rig} aria-hidden="true">
      <div className="mount">
        <div className="wheel">
          <div className="disc"/>
          <Gauge />
          <div className="axis horizontal"/><div className="axis vertical"/>
          <div className="nozzle">
            <Nozzle />
            <Spray />
          </div>
        </div>
      </div>
    </div>
  );
}
