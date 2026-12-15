// Each wheel burst or single-finger swipe can request one adjacent scene.
// Keep normal browser input outside the pinned area and at both ends.
export function bindSceneInput(
  step: () => number | null,
  count: number,
  select: (index: number) => void
) {
  const blocked = (target: EventTarget | null) =>
    document.documentElement.classList.contains('nav-drawer-open') ||
    (target instanceof Element &&
      !!target.closest(
        '[data-nav-panel], dialog, [role="dialog"], [role="menu"], input, textarea, select, [contenteditable]'
      ));
  const inside = (n: number) => n >= 0 && n < count;
  // Trackpads report wheel samples, not finger lift. Compare when the
  // browser sampled this event with when we HANDLED the previous one.
  // Time spent waiting in the browser's input queue isn't a gesture break.
  let handledAt = -Infinity;
  let previous = 0;
  let fading = 0;
  let tail = false;
  let taken = false;
  let direction = 0;
  // Some browsers dispatch one sample per rendered frame. Even a long
  // frame inside that stream isn't a release. Stop counting after a gap.
  let frames = 2;
  let pending = 0;
  function countFrame() {
    frames++;
    pending = frames < 2 ? requestAnimationFrame(countFrame) : 0;
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || e.metaKey || e.defaultPrevented || !e.cancelable || blocked(e.target)) return;
    const current = step();
    if (current === null) {
      taken = false;
      handledAt = -Infinity;
      return;
    }
    const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    const amount = Math.abs(delta) * (e.deltaMode === 0 ? 1 : 40);
    if (!amount) return;
    const sign = Math.sign(delta);
    const now = performance.now();
    const idle = (e.timeStamp || now) - handledAt;
    handledAt = now;

    // Start on the first sample. A distinct reverse stroke or a new pulse
    // after momentum dies can redirect the spring without any idle frames.
    const reverse = sign !== direction && amount >= 6;
    const renewed = tail && amount >= 3 && amount > previous;
    const separate = frames >= 2 && idle > 36;
    frames = 0;
    if (!pending) pending = requestAnimationFrame(countFrame);
    if (!taken || separate || reverse || renewed) {
      fading = previous = 0;
      taken = tail = false;
    }
    if (amount !== previous) fading = amount < previous ? fading + 1 : 0;
    if (fading >= 3 && amount <= 2) tail = true;
    previous = amount;
    // Consume the remaining momentum even if we just reached an end stop.
    if (!taken && !inside(current + sign)) return;
    e.preventDefault();
    if (taken) return;
    direction = sign;
    taken = true;
    select(current + sign);
  }

  let swipe:
    { x: number; y: number; from: number; horizontal?: boolean; done?: boolean } | undefined;
  function touchStart(e: TouchEvent) {
    const from = step();
    swipe = undefined;
    if (from === null || e.touches.length !== 1 || blocked(e.target)) return;
    const finger = e.touches[0];
    swipe = { x: finger.clientX, y: finger.clientY, from };
  }
  function touchMove(e: TouchEvent) {
    if (!swipe || e.touches.length !== 1 || !e.cancelable) return;
    const dx = swipe.x - e.touches[0].clientX;
    const dy = swipe.y - e.touches[0].clientY;
    if (swipe.horizontal === undefined) {
      if (!dx && !dy) return;
      swipe.horizontal = Math.abs(dx) > Math.abs(dy);
      if (!swipe.horizontal && !inside(swipe.from + Math.sign(dy))) {
        swipe = undefined;
        return;
      }
    }
    e.preventDefault();
    const delta = swipe.horizontal ? dx : dy;
    if (swipe.done || Math.abs(delta) < 7) return;
    const dest = swipe.from + Math.sign(delta);
    if (swipe.horizontal || inside(dest)) {
      swipe.done = true;
      select(dest);
    }
  }
  function endSwipe() {
    swipe = undefined;
  }
  function key(e: KeyboardEvent) {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.defaultPrevented ||
      blocked(e.target) ||
      (e.target instanceof Element && e.target.closest('header'))
    )
      return;
    const current = step();
    if (current === null) return;
    if (e.key === ' ' && e.target instanceof Element && e.target.closest('button, a')) return;
    const dir =
      e.key === ' '
        ? e.shiftKey
          ? -1
          : 1
        : ['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)
          ? 1
          : ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)
            ? -1
            : 0;
    if (!dir || !inside(current + dir)) return;
    e.preventDefault();
    if (!e.repeat) select(current + dir);
  }
  // Outside the pinned reel the browser can scroll without waiting on a
  // cancelable wheel/touch listener. Keep keyboard navigation independent.
  let listening = false;
  function sync() {
    const pinned = step() !== null;
    if (pinned === listening) return;
    listening = pinned;
    if (pinned) {
      window.addEventListener('wheel', wheel, { passive: false });
      window.addEventListener('touchstart', touchStart, { passive: true });
      window.addEventListener('touchmove', touchMove, { passive: false });
    } else {
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchmove', touchMove);
      taken = false;
      handledAt = -Infinity;
      endSwipe();
    }
  }
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('pageshow', sync);
  window.addEventListener('keydown', key);
  window.addEventListener('touchend', endSwipe, { passive: true });
  window.addEventListener('touchcancel', endSwipe, { passive: true });
  return sync;
}
