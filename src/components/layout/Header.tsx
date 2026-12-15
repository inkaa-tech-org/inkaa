import {
  CONTACT_NAV_ITEM,
  isNavPathActive,
  normalizePath,
  PRIMARY_NAV_ITEMS,
} from '../../lib/navigation';

import type { SurfacePolarity } from '../../lib/site';
function preview(path: string) {
  return path.split('/').at(-1)!;
}
export function Header({
  currentPath,
  initialSurface,
}: {
  currentPath: string;
  initialSurface: SurfacePolarity;
}) {
  const isContactActive = isNavPathActive(currentPath, CONTACT_NAV_ITEM.href);
  return (
    <header id="site-header" className="site-header" data-surface={initialSurface}>
      <div className="site-header__bar">
        <div className="inkaa-container site-header__inner">
          <a
            href="/"
            className="site-header__brand"
            aria-label="INKAA — Home"
            aria-current={currentPath === '/' ? 'page' : undefined}
          >
            <img
              className="logo-ivory"
              src="/brand/inkaa-horizontal-ivory.svg"
              width="180"
              height="65"
              alt=""
            />
            <img
              className="logo-midnight"
              src="/brand/inkaa-horizontal-midnight.svg"
              width="180"
              height="65"
              alt=""
            />
          </a>

          <nav className="site-nav" aria-label="Primary navigation">
            <ul className="site-nav__list">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const active = isNavPathActive(currentPath, item.href);
                const exactActive = currentPath === normalizePath(item.href);
                const hasChildren = Boolean(item.children && item.children.length > 0);
                return (
                  <li
                    key={item.href}
                    className="site-nav__item"
                    data-nav-group={hasChildren ? item.id : undefined}
                  >
                    <a
                      href={item.href}
                      className={'site-nav__link' + (active ? ' is-active' : '')}
                      aria-current={exactActive ? 'page' : undefined}
                    >
                      {item.label}
                    </a>
                    {hasChildren && item.children && (
                      <>
                        <button
                          type="button"
                          className="site-nav__toggle"
                          aria-expanded="false"
                          aria-controls={`desktop-panel-${item.id}`}
                          aria-label={`Toggle ${item.label} menu`}
                          data-nav-toggle={item.id}
                        >
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            aria-hidden="true"
                            className="site-nav__chevron"
                          >
                            <path
                              d="M2.25 4.5L6 8.25L9.75 4.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>

                        <div
                          id={`desktop-panel-${item.id}`}
                          className="site-header__panel"
                          data-nav-panel={item.id}
                          hidden
                        >
                          <div className="inkaa-container editorial-grid site-header__panel-grid">
                            <div className="menu-view" aria-hidden="true">
                              <img
                                className="menu-image"
                                alt=""
                                loading="lazy"
                                width="960"
                                height="540"
                                src={'/scenes/' + preview(item.children[0].href) + '-sm.webp'}
                              />
                              <div className="menu-caption">
                                <span>{item.label}</span>
                                <em>{item.children[0].label}</em>
                                <p>{item.children[0].description}</p>
                              </div>
                            </div>
                            <ul className="site-header__panel-links">
                              {item.children.map((child, index) => {
                                const childActive = currentPath === normalizePath(child.href);
                                return (
                                  <li key={child.href} className="site-header__panel-item">
                                    <a
                                      data-view-scene={preview(child.href)}
                                      href={child.href}
                                      className={
                                        'site-header__panel-link' +
                                        (childActive ? ' is-active' : '')
                                      }
                                      aria-current={childActive ? 'page' : undefined}
                                    >
                                      <span className="site-header__panel-link-head">
                                        <span
                                          className="site-header__panel-index"
                                          aria-hidden="true"
                                        >
                                          {item.id === 'domains'
                                            ? (child.indexCode ?? '—')
                                            : String(index + 1).padStart(2, '0')}
                                        </span>
                                        <span className="site-header__panel-link-label">
                                          {child.label}
                                        </span>
                                        {child.status === 'active' && (
                                          <span className="site-header__status-tag">Active</span>
                                        )}
                                      </span>
                                      <span className="site-header__panel-link-desc">
                                        {child.description}
                                      </span>
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="site-header__actions">
            <a
              href={CONTACT_NAV_ITEM.href}
              className={'site-header__cta' + (isContactActive ? ' is-active' : '')}
              aria-current={isContactActive ? 'page' : undefined}
            >
              {CONTACT_NAV_ITEM.label}
            </a>

            <button
              id="mobile-menu-toggle"
              type="button"
              className="site-header__mobile-toggle"
              aria-expanded="false"
              aria-controls="mobile-nav-drawer"
              aria-label="Open navigation menu"
            >
              <span className="site-header__mobile-toggle-label">Menu</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                aria-hidden="true"
                className="site-header__mobile-toggle-icon"
              >
                <path
                  d="M3 6H17M3 10H17M3 14H17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <noscript>
          <div className="inkaa-container mobile-noscript-wrap">
            <details className="mobile-noscript-details">
              <summary className="mobile-noscript-summary">Menu — All Sections</summary>
              <nav aria-label="Fallback site navigation" className="mobile-noscript-nav">
                <ul className="mobile-noscript-list">
                  {PRIMARY_NAV_ITEMS.map((item) => (
                    <li key={item.href} className="mobile-noscript-group">
                      <a href={item.href} className="mobile-noscript-link">
                        {item.label}
                      </a>
                      {item.children && (
                        <ul className="mobile-noscript-sublist">
                          {item.children.map((child) => (
                            <li key={child.href}>
                              <a href={child.href} className="mobile-noscript-sublink">
                                {child.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                  <li className="mobile-noscript-group">
                    <a href={CONTACT_NAV_ITEM.href} className="mobile-noscript-link">
                      {CONTACT_NAV_ITEM.label}
                    </a>
                  </li>
                </ul>
              </nav>
            </details>
          </div>
        </noscript>
      </div>

      <div
        id="mobile-nav-drawer"
        className="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        hidden
      >
        <div className="inkaa-container mobile-drawer__header">
          <a href="/" className="site-header__brand" aria-label="INKAA — Home">
            <img
              className="logo-ivory"
              src="/brand/inkaa-horizontal-ivory.svg"
              width="180"
              height="65"
              alt=""
            />
            <img
              className="logo-midnight"
              src="/brand/inkaa-horizontal-midnight.svg"
              width="180"
              height="65"
              alt=""
            />
          </a>
          <button
            id="mobile-menu-close"
            type="button"
            className="mobile-drawer__close"
            aria-label="Close navigation menu"
          >
            <span className="mobile-drawer__close-label">Close</span>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path
                d="M4.5 4.5L15.5 15.5M15.5 4.5L4.5 15.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <nav className="inkaa-container mobile-drawer__body" aria-label="Mobile navigation">
          <ul className="mobile-drawer__list">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const exactActive = currentPath === normalizePath(item.href);
              return (
                <li key={item.href} className="mobile-drawer__group">
                  <a
                    href={item.href}
                    className={'mobile-drawer__primary-link' + (exactActive ? ' is-active' : '')}
                    aria-current={exactActive ? 'page' : undefined}
                  >
                    {item.label}
                  </a>
                  {item.children && (
                    <>
                      <button
                        type="button"
                        data-mobile-group=""
                        className="group-control"
                        aria-label={'Toggle ' + item.label + ' links'}
                        aria-controls={'links-' + item.id}
                        aria-expanded={isNavPathActive(currentPath, item.href)}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="22"
                          height="22"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          aria-hidden="true"
                        >
                          <path d="M5 12H19" />
                          <path d="M12 5V19" />
                        </svg>
                      </button>
                      <ul
                        id={'links-' + item.id}
                        hidden={!isNavPathActive(currentPath, item.href)}
                        className="mobile-drawer__sublist"
                      >
                        {item.children.map((child) => {
                          const childActive = currentPath === normalizePath(child.href);
                          return (
                            <li key={child.href}>
                              <a
                                href={child.href}
                                className={
                                  'mobile-drawer__sublink' + (childActive ? ' is-active' : '')
                                }
                                aria-current={childActive ? 'page' : undefined}
                              >
                                {child.indexCode && (
                                  <span className="type-index mobile-drawer__index">
                                    {child.indexCode}
                                  </span>
                                )}
                                <span>{child.label}</span>
                                <img
                                  className="drawer-thumb"
                                  alt=""
                                  loading="lazy"
                                  width="72"
                                  height="40"
                                  src={'/scenes/' + preview(child.href) + '-sm.webp'}
                                />
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="mobile-drawer__footer">
            <a
              href={CONTACT_NAV_ITEM.href}
              className={'mobile-drawer__cta' + (isContactActive ? ' is-active' : '')}
              aria-current={isContactActive ? 'page' : undefined}
            >
              {CONTACT_NAV_ITEM.label}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
