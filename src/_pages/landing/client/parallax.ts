import { gsap } from "gsap";
import { photoOffset } from "./geometry";

export function parallax() {
  const layers = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"), (frame) => {
    const image = frame.querySelector("img")!;
    return {
      frame,
      image,
      setY: gsap.quickSetter(image, "y", "px"),
      hero: frame.dataset.parallax === "hero",
      previous: 0,
    };
  });

  function reset() {
    for (const layer of layers) {
      layer.image.style.removeProperty("transform");
      layer.frame.style.removeProperty("--shadow");
      layer.previous = 0;
    }
  }

  return {
    reset,
    update(bar: number) {
      const viewport = innerHeight;
      const scroll = Math.max(0, scrollY);
      const positions = layers.map(({ frame, image, hero }) => {
        const { top, height, bottom } = frame.getBoundingClientRect();
        if (height <= 0 || !image.naturalWidth) return 0;
        if (bottom <= bar || top >= viewport) return null;
        return hero
          ? Math.min(scroll * 0.24, height * 0.24)
          : photoOffset(top, height, bar, viewport);
      });
      layers.forEach((layer, i) => {
        const y = positions[i];
        if (y === null || y === layer.previous) return;
        layer.setY(y);
        if (!y) layer.image.style.removeProperty("transform");
        if (layer.hero) layer.frame.style.setProperty("--shadow", String(Math.min(0.82, y / 75)));
        layer.previous = y;
      });
    },
  };
}
