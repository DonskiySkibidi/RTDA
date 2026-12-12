export function anchors(header: HTMLElement, signal: AbortSignal, initial: boolean) {
  const links = Array.from(header.querySelectorAll<HTMLAnchorElement>("a:not(.logo)"));
  const sections = Array.from(document.querySelectorAll("main section"));
  const mobile = matchMedia("(width < 720px)");
  let contact: HTMLAnchorElement | null = null;
  let keyboard = true;
  window.addEventListener(
    "pointerdown",
    () => {
      keyboard = false;
    },
    { signal, capture: true },
  );
  window.addEventListener(
    "keydown",
    () => {
      keyboard = true;
    },
    { signal, capture: true },
  );

  function update() {
    const line = innerHeight * 0.4;
    const here = sections.filter((s) => s.getBoundingClientRect().top <= line).at(-1);
    const visible = links.find((a) => a.hash === "#" + here?.id && a.getClientRects().length);
    for (const link of links) {
      if (link === visible) {
        if (!link.hasAttribute("aria-current")) link.setAttribute("aria-current", "location");
      } else if (link.hasAttribute("aria-current")) link.removeAttribute("aria-current");
    }
  }

  function focusTarget() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches("main section, main article")) target.focus({ preventScroll: true });
  }

  window.addEventListener("hashchange", focusTarget, { signal });
  document.addEventListener(
    "click",
    (event) => {
      const a = event.target instanceof Element && event.target.closest("a");
      if (
        a &&
        a.hash &&
        a.hash === location.hash &&
        !event.defaultPrevented &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
      )
        focusTarget();
    },
    { signal },
  );

  document.addEventListener(
    "focusin",
    ({ target }) => {
      contact =
        target instanceof HTMLAnchorElement && header.contains(target) && target.hash === "#C"
          ? target
          : null;
      // Moving a link between pointerdown and pointerup cancels the click in WebKit.
      if (
        !keyboard ||
        !(target instanceof HTMLAnchorElement) ||
        header.contains(target) ||
        target.matches(".skip")
      )
        return;
      const rect = target.getBoundingClientRect();
      if (rect.top < header.offsetHeight + 8 || rect.bottom > innerHeight - 8) {
        target.scrollIntoView({ block: "center" });
      }
    },
    { signal },
  );
  document.addEventListener(
    "focusout",
    ({ target }) => {
      // When the media query hides a focused link, some browsers blur it before change.
      if (contact && contact === target && contact.getClientRects().length) contact = null;
    },
    { signal },
  );
  mobile.addEventListener(
    "change",
    () => {
      if (contact && !contact.getClientRects().length) {
        links
          .find((a) => a.hash === "#C" && a.getClientRects().length)
          ?.focus({ preventScroll: true });
      }
      update();
    },
    { signal },
  );

  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  if (
    initial &&
    nav?.type === "navigate" &&
    document.activeElement === document.body &&
    !navigator.userActivation?.hasBeenActive
  ) {
    focusTarget();
  }
  return update;
}
