import { animate } from "motion";

export function headerShade(header: HTMLElement) {
  let target = -1;
  let value = 0;
  let animation: { stop(): void } | undefined;

  function paint(alpha: number) {
    value = alpha;
    header.style.setProperty("--shade", String(alpha));
  }

  return {
    update(solid: boolean, immediate: boolean) {
      const next = solid ? 1 : 0;
      if (!immediate && next === target) return;
      const initial = target === -1;
      target = next;
      animation?.stop();
      animation = undefined;
      if (initial || immediate || value === next) {
        paint(next);
        return;
      }
      // Reverse from the currently painted opacity even on a quick scroll back.
      animation = animate(value, next, {
        duration: solid ? 0.4 : 0.52,
        ease: [0.22, 0.65, 0.28, 1],
        onUpdate: paint,
        onComplete: () => paint(next),
      });
    },
    dispose() {
      animation?.stop();
      header.style.removeProperty("--shade");
    },
  };
}
