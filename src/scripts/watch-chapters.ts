// These landmarks move with the document. Measure on layout changes, not
// during every wheel or touch sample. The last matching chapter wins on jumps.
export function watchChapters(
  nodes: Element[],
  line: number,
  select: (index: number) => void,
  signal: AbortSignal
) {
  if (!nodes.length) return;
  let tops: number[] = [];
  let active: number | undefined;
  function update() {
    const y = scrollY + innerHeight * line;
    let index = -1;
    for (let i = 0; i < tops.length; i++) if (tops[i] < y) index = i;
    if (index === active) return;
    active = index;
    select(index);
  }
  function measure() {
    const y = scrollY;
    tops = nodes.map((el) => el.getBoundingClientRect().top + y);
    update();
  }
  const resize = new ResizeObserver(measure);
  for (const node of nodes) resize.observe(node);
  resize.observe(document.body);
  window.addEventListener('pageshow', measure, { signal });
  window.addEventListener('resize', measure, { signal });
  window.addEventListener('scroll', update, { passive: true, signal });
  signal.addEventListener('abort', () => resize.disconnect(), { once: true });
  measure();
}
