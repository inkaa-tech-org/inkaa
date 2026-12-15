type SurfacePolarity = 'light' | 'dark';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.closest('[hidden],[inert],[aria-hidden="true"]') && el.getClientRects().length > 0
  );
}

function initNavigation(): void {
  const header = document.getElementById('site-header');
  if (!header) return;

  const mainEl = document.getElementById('main-content');
  const footerEl = document.getElementById('site-footer');
  const headerBarEl = header.querySelector<HTMLElement>('.site-header__bar');

  const toggleButtons = Array.from(header.querySelectorAll<HTMLButtonElement>('[data-nav-toggle]'));
  const panels = Array.from(header.querySelectorAll<HTMLElement>('[data-nav-panel]'));

  let activeDesktopGroup: string | null = null;

  const closeDesktopPanels = (restoreFocusToId?: string): void => {
    if (!activeDesktopGroup) return;
    activeDesktopGroup = null;

    for (const btn of toggleButtons) {
      btn.setAttribute('aria-expanded', 'false');
    }
    for (const panel of panels) {
      panel.hidden = true;
    }

    if (restoreFocusToId) {
      const targetBtn = toggleButtons.find((btn) => btn.dataset.navToggle === restoreFocusToId);
      targetBtn?.focus();
    }
  };

  const openDesktopPanel = (groupId: string): void => {
    if (activeDesktopGroup === groupId) {
      closeDesktopPanels();
      return;
    }

    activeDesktopGroup = groupId;
    for (const btn of toggleButtons) {
      const isMatch = btn.dataset.navToggle === groupId;
      btn.setAttribute('aria-expanded', String(isMatch));
    }
    for (const panel of panels) {
      const isMatch = panel.dataset.navPanel === groupId;
      panel.hidden = !isMatch;
    }
  };

  for (const btn of toggleButtons) {
    btn.addEventListener('click', () => {
      const groupId = btn.dataset.navToggle;
      if (!groupId) return;
      openDesktopPanel(groupId);
    });
  }

  // Mobile drawer state & focus trap
  const mobileToggle = document.getElementById('mobile-menu-toggle') as HTMLButtonElement | null;
  const mobileClose = document.getElementById('mobile-menu-close') as HTMLButtonElement | null;
  const mobileDrawer = document.getElementById('mobile-nav-drawer');

  let isMobileOpen = false;

  const setBackgroundInert = (inertState: boolean): void => {
    const targets = [mainEl, footerEl, headerBarEl];
    for (const target of targets) {
      if (!target) continue;
      if (inertState) {
        target.setAttribute('inert', '');
      } else {
        target.removeAttribute('inert');
      }
    }
  };

  const openMobileDrawer = (): void => {
    if (!mobileDrawer || !mobileToggle || isMobileOpen) return;
    closeDesktopPanels();
    isMobileOpen = true;
    mobileDrawer.hidden = false;
    mobileDrawer.scrollTop = 0;
    mobileToggle.setAttribute('aria-expanded', 'true');
    mobileToggle.setAttribute('aria-label', 'Close navigation menu');
    document.documentElement.classList.add('nav-drawer-open');
    setBackgroundInert(true);
    window.dispatchEvent(new CustomEvent('inkaa:menu-open'));
    mobileClose?.focus();
  };

  const closeMobileDrawer = (restoreFocus = true): void => {
    if (!mobileDrawer || !mobileToggle || !isMobileOpen) return;
    isMobileOpen = false;
    mobileDrawer.hidden = true;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.setAttribute('aria-label', 'Open navigation menu');
    document.documentElement.classList.remove('nav-drawer-open');
    setBackgroundInert(false);
    window.dispatchEvent(new CustomEvent('inkaa:menu-close'));
    if (restoreFocus) {
      mobileToggle.focus();
    }
  };

  mobileToggle?.addEventListener('click', () => {
    if (isMobileOpen) {
      closeMobileDrawer(true);
    } else {
      openMobileDrawer();
    }
  });

  mobileClose?.addEventListener('click', () => {
    closeMobileDrawer(true);
  });

  window.addEventListener('pagehide', () => {
    closeDesktopPanels();
    closeMobileDrawer(false);
  });
  if (mobileDrawer) {
    const toggles = mobileDrawer.querySelectorAll<HTMLButtonElement>('[data-mobile-group]');
    for (const toggle of toggles)
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        for (const button of toggles) {
          const visible = open && button === toggle;
          button.setAttribute('aria-expanded', String(visible));
          document.getElementById(button.getAttribute('aria-controls')!)!.hidden = !visible;
        }
        toggle.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      });
    mobileDrawer.addEventListener('click', (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('a[href]')) {
        closeMobileDrawer(false);
      }
    });
  }

  // Global keyboard handling: Escape & Mobile Focus Trap
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      if (isMobileOpen) {
        event.preventDefault();
        closeMobileDrawer(true);
        return;
      }
      if (activeDesktopGroup) {
        event.preventDefault();
        closeDesktopPanels(activeDesktopGroup);
        return;
      }
    }

    if (event.key === 'Tab' && isMobileOpen && mobileDrawer) {
      event.preventDefault();
      const focusables = getFocusableElements(mobileDrawer);
      if (focusables.length === 0) return;

      const activeEl = document.activeElement;
      const currentIdx = activeEl instanceof HTMLElement ? focusables.indexOf(activeEl) : -1;
      const nextIdx = event.shiftKey
        ? currentIdx <= 0
          ? focusables.length - 1
          : currentIdx - 1
        : currentIdx === -1 || currentIdx >= focusables.length - 1
          ? 0
          : currentIdx + 1;

      focusables[nextIdx]?.focus();
    }
  };

  document.addEventListener('keydown', handleKeyDown);

  // Close desktop panel when clicking outside the header
  const handleDocumentClick = (event: MouseEvent): void => {
    if (!activeDesktopGroup) return;
    const target = event.target;
    if (target instanceof Node && !header.contains(target)) {
      closeDesktopPanels();
    }
  };

  document.addEventListener('click', handleDocumentClick);

  // Close panels/drawers when crossing the desktop breakpoint
  const desktopMedia = window.matchMedia('(min-width: 1024px)');
  const handleBreakpointChange = (e: MediaQueryListEvent): void => {
    if (e.matches && isMobileOpen) {
      closeMobileDrawer(false);
    }
    if (!e.matches && activeDesktopGroup) {
      closeDesktopPanels();
    }
  };
  desktopMedia.addEventListener('change', handleBreakpointChange);

  // Light / Dark header surface adaptation via IntersectionObserver
  let surfaceObserver: IntersectionObserver | null = null;
  function observeSections() {
    if (!header) return;
    surfaceObserver?.disconnect();
    const surfaceSections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-header-surface]')
    );

    if (surfaceSections.length > 0 && 'IntersectionObserver' in window) {
      const visibleSurfaces = new Set<HTMLElement>();

      const applyTopmostVisibleSurface = (): void => {
        if (visibleSurfaces.size === 0) return;
        // Choose the last intersecting section in document order (the lower/current band under header)
        let chosen: HTMLElement | null = null;
        for (const section of surfaceSections) {
          if (visibleSurfaces.has(section)) {
            chosen = section;
          }
        }
        const nextSurface = chosen?.dataset.headerSurface as SurfacePolarity | undefined;
        if (nextSurface === 'light' || nextSurface === 'dark') {
          if (header.dataset.surface !== nextSurface) {
            header.dataset.surface = nextSurface;
          }
        }
      };

      surfaceObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (entry.isIntersecting) {
              visibleSurfaces.add(el);
            } else {
              visibleSurfaces.delete(el);
            }
          }
          applyTopmostVisibleSurface();
        },
        {
          rootMargin: '-24px 0px -88% 0px',
          threshold: 0,
        }
      );

      for (const section of surfaceSections) {
        surfaceObserver.observe(section);
      }
    }
  }
  observeSections();
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) observeSections();
  });
  const handlePageHide = (event: PageTransitionEvent): void => {
    if (event.persisted) return;
    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('click', handleDocumentClick);
    desktopMedia.removeEventListener('change', handleBreakpointChange);
    surfaceObserver?.disconnect();
    window.removeEventListener('pagehide', handlePageHide);
  };

  window.addEventListener('pagehide', handlePageHide);
}

initNavigation();
