// Only translate through the part of the image that lies outside the visible
// window. A short photo settles at its exact resting crop when fully visible.
export function photoOffset(top: number, height: number, bar: number, viewport: number) {
  if (!(height > 0) || !Number.isFinite(top + height)) return 0;
  const above = Math.max(0, bar - top);
  const below = Math.max(0, top + height - viewport);
  const limit = Math.min(height * 0.21, viewport * 0.22);
  return Math.max(-limit, Math.min(limit, (above - below) * 0.25));
}
