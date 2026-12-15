import { SITE_CONFIG } from '../../lib/site';
import { PRIMARY_NAV_ITEMS, FOOTER_COLUMNS } from '../../lib/navigation';
import { Landscape } from '../Cinema';
import { Arrow } from '../Art';

export function Footer() {
  return (
    <footer id="site-footer" data-surface="dark" data-header-surface="dark">
      <div className="wrap footer-main">
        <div className="signature">
          <img alt="" width="80" height="80" loading="lazy" src="/brand/inkaa-icon-ivory.svg" />
          <p>
            Robotics and autonomy, <br />
            starting on land.
            <a className="signature-email" href={'mailto:' + SITE_CONFIG.email}>
              {SITE_CONFIG.email}
            </a>
          </p>
        </div>
        <nav aria-label="Footer">
          {[
            ...PRIMARY_NAV_ITEMS,
            { label: 'Our Story', href: '/company/our-story' },
            { label: 'Contact', href: '/contact' },
          ].map(({ label, href }) => (
            <a key={href} href={href}>
              {label}
              <Arrow />
            </a>
          ))}
        </nav>
        <a className="return" href="#top">
          <Arrow /> Back to top
        </a>
      </div>
      <div className="estuary" aria-hidden="true">
        <div className="shore">
          <Landscape kind="land" />
          <img
            className="summit"
            src="/brand/inkaa-wordmark-ivory.svg"
            alt=""
            loading="lazy"
            width="341"
            height="155"
          />
        </div>
        <div className="lake">
          <Landscape kind="water" />
          <img
            className="mirror"
            src="/brand/inkaa-wordmark-ivory.svg"
            alt=""
            loading="lazy"
            width="341"
            height="155"
          />
          <canvas data-reflection="" />
        </div>
      </div>
      <div className="wrap footer-bottom">
        <a href="/">© {SITE_CONFIG.legalName}</a>
        {FOOTER_COLUMNS.at(-1)?.links.map(({ label, href }) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </div>
    </footer>
  );
}
