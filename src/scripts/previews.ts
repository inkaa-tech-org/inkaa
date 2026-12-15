export function startPreviews() {
  const desktop = matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine)');
  for (const group of document.querySelectorAll<HTMLElement>('[data-nav-group]')) {
    const toggle = group.querySelector<HTMLButtonElement>('[data-nav-toggle]')!;
    const lead = group.querySelector<HTMLElement>('.site-nav__link')!;
    const panel = group.querySelector<HTMLElement>('[data-nav-panel]')!;
    const screen = panel.querySelector<HTMLElement>('.menu-view')!;
    const links = Array.from(panel.querySelectorAll<HTMLAnchorElement>('[data-view-scene]'));
    const caption = screen.querySelector<HTMLElement>('.menu-caption')!;
    let selected: HTMLElement | undefined;
    let opening = 0,
      closing = 0;
    const stop = () => {
      clearTimeout(opening);
      clearTimeout(closing);
    };
    function show(link: HTMLElement) {
      if (selected === link) return;
      selected?.classList.remove('previewing');
      selected = link;
      link.classList.add('previewing');
      const src = '/scenes/' + link.dataset.viewScene + '-sm.webp';
      const current = screen.querySelector<HTMLImageElement>('img:last-of-type')!;
      if (current.getAttribute('src') !== src) {
        const image = new Image();
        image.className = 'menu-image';
        image.alt = '';
        image.src = src;
        image
          .decode()
          .then(() => {
            if (selected !== link || panel.hidden) return;
            screen.insertBefore(image, caption);
            const animation = matchMedia('(prefers-reduced-motion:reduce)').matches
              ? null
              : image.animate(
                  [
                    { opacity: 0, scale: 1.07 },
                    { opacity: 1, scale: 1 },
                  ],
                  { duration: 540, easing: 'cubic-bezier(.18,.7,.23,1)' }
                );
            const remove = () => current.remove();
            if (animation) animation.finished.then(remove, remove);
            else remove();
          })
          .catch(() => {
            /* Keep the last complete preview. */
          });
      }
      caption.querySelector('em')!.textContent = link.querySelector(
        '.site-header__panel-link-label'
      )!.textContent;
      caption.querySelector('p')!.textContent = link.querySelector(
        '.site-header__panel-link-desc'
      )!.textContent;
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
        caption.getAnimations().forEach((a) => a.cancel());
        caption.animate([{ translate: '0 9px' }, { translate: '0 0' }], {
          duration: 420,
          easing: 'ease-out',
        });
      }
    }
    for (const link of links) {
      link.addEventListener('pointerenter', () => show(link));
      link.addEventListener('focus', () => show(link));
    }
    new MutationObserver(() => {
      if (panel.hidden) {
        stop();
        selected?.classList.remove('previewing');
        selected = undefined;
      } else show(links.find((l) => l.matches('[aria-current]')) ?? links[0]);
    }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    // Hovering a label opens its links. The chevron remains a predictable click toggle.
    lead.addEventListener('pointerenter', (e) => {
      if (!desktop.matches || e.pointerType === 'touch' || !panel.hidden) return;
      stop();
      opening = window.setTimeout(() => {
        if (panel.hidden && lead.matches(':hover')) toggle.click();
      }, 170);
    });
    group.addEventListener('pointerenter', () => clearTimeout(closing));
    group.addEventListener('pointerleave', () => {
      stop();
      if (!desktop.matches) return;
      closing = window.setTimeout(() => {
        if (!panel.hidden && !panel.contains(document.activeElement) && !group.matches(':hover'))
          toggle.click();
      }, 260);
    });
    group.addEventListener('focusout', (e) => {
      if (!panel.hidden && e.relatedTarget instanceof Element && !group.contains(e.relatedTarget))
        toggle.click();
    });
    window.addEventListener('pagehide', stop);
  }
}
