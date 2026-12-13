export const legal = {
  privacy: {
    title: 'Privacy Notice',
    lead: 'How this pre-release public website handles visitor information, browser storage, and enquiry submissions.',
    body: (
      <section
        className="legal-section editorial-section--tight"
        data-surface="light"
        data-header-surface="light"
        aria-labelledby="privacy-review-notice"
      >
        <div className="inkaa-container editorial-grid">
          <div className="col-offset-reading editorial-prose legal-prose">
            <div className="legal-notice" role="note" aria-labelledby="privacy-review-notice">
              <h2 id="privacy-review-notice" className="type-h3 legal-notice__title">
                Pre-release legal review notice
              </h2>
              <p className="type-small legal-notice__copy">
                This text is prepared for INKAA’s private pre-release build and is explicitly
                flagged for formal human legal review prior to public launch or commercial
                operation.
              </p>
            </div>

            <h2 className="type-h2">1. No third-party tracking or advertising cookies</h2>
            <p className="type-body">
              This static website sets no advertising, behavioural profiling, or cross-site
              analytics cookies. Fonts, vector marks, and scripts are self-hosted without
              third-party font or telemetry networks.
            </p>

            <h2 className="type-h2">2. Client-side storage</h2>
            <p className="type-body">
              When an enquiry endpoint is configured on the Contact page, the browser records only a
              temporary submission timestamp in <code>sessionStorage</code> to enforce a 60-second
              rate-limiting cooldown between submissions. That value remains in the visitor’s
              browser session and clears automatically when the tab is closed.
            </p>

            <h2 className="type-h2">3. Enquiry submissions and unconfigured builds</h2>
            <p className="type-body">
              On pre-release builds where no enquiry endpoint is configured, no form values are
              transmitted to any server or stored persistently. When an endpoint is enabled, only
              the fields voluntarily submitted on the Contact page (category, name, optional
              organisation, email address, and message) are transmitted to handle the enquiry.
            </p>

            <h2 className="type-h2">4. Enquiries about privacy</h2>
            <p className="type-body">
              Questions regarding this notice may be directed through our{' '}
              <a href="/contact">Contact page</a> once public submission is active.
            </p>
          </div>
        </div>
      </section>
    ),
  },
  terms: {
    title: 'Terms of Use',
    lead: 'Conditions governing public access to INKAA’s corporate website and informational materials.',
    body: (
      <section
        className="legal-section editorial-section--tight"
        data-surface="light"
        data-header-surface="light"
        aria-labelledby="terms-review-notice"
      >
        <div className="inkaa-container editorial-grid">
          <div className="col-offset-reading editorial-prose legal-prose">
            <div className="legal-notice" role="note" aria-labelledby="terms-review-notice">
              <h2 id="terms-review-notice" className="type-h3 legal-notice__title">
                Pre-release legal review notice
              </h2>
              <p className="type-small legal-notice__copy">
                These terms are drafted for INKAA’s pre-release website and require formal human
                legal review prior to public launch.
              </p>
            </div>

            <h2 className="type-h2">1. Informational purpose only</h2>
            <p className="type-body">
              Content on this website is provided solely to describe INKAA’s early-stage research
              direction and engineering philosophy. Nothing published here constitutes a commercial
              offer, binding technical specification, warranty of availability, or performance
              guarantee.
            </p>

            <h2 className="type-h2">2. Forward-looking statements</h2>
            <p className="type-body">
              References to long-horizon domains—including Sky, Water, Space, and
              Underground—describe intended future areas of engineering study rather than current
              operational programmes or active deployments.
            </p>

            <h2 className="type-h2">3. Brand marks and intellectual property</h2>
            <p className="type-body">
              The INKAA name, its wordmarks and the Horizon emblem remain the property of INKAA and
              may not be altered, recoloured, or used in misleading association without written
              permission.
            </p>

            <h2 className="type-h2">4. Acceptable use</h2>
            <p className="type-body">
              Visitors may not attempt automated abuse of the Contact interface, bypass security
              controls, or misrepresent affiliation with INKAA.
            </p>
          </div>
        </div>
      </section>
    ),
  },
  accessibility: {
    title: 'Accessibility',
    lead: 'INKAA designs its public web experience to meet WCAG 2.2 Level AA across assistive technologies, keyboard navigation, and low-motion preferences.',
    body: (
      <section
        className="legal-section editorial-section--tight"
        data-surface="light"
        data-header-surface="light"
        aria-labelledby="a11y-measures-heading"
      >
        <div className="inkaa-container editorial-grid">
          <div className="col-offset-reading editorial-prose legal-prose">
            <h2 id="a11y-measures-heading" className="type-h2">
              Measures built into this site
            </h2>
            <ul className="a11y-list">
              <li className="type-body">
                <strong>Keyboard navigation and focus visibility:</strong> Every interactive control
                supports full keyboard operation, skip-to-content navigation, Escape dismissal for
                open navigation panels, and high-contrast focus outlines adapted to light and dark
                surfaces.
              </li>
              <li className="type-body">
                <strong>Complete content without JavaScript or motion:</strong> Static-first HTML
                ensures every page, navigation path, and domain summary remains readable when
                JavaScript is disabled, and <code>prefers-reduced-motion</code> suppresses scroll
                animation and WebGL loops.
              </li>
              <li className="type-body">
                <strong>Typography.</strong> Dedicated fonts and generous line spacing keep the
                lettering on Our Story legible.
              </li>
              <li className="type-body">
                <strong>Accessible forms:</strong> Enquiry controls use explicit labels, grouped
                fieldsets, inline validation linked via <code>aria-describedby</code>, and live
                status announcements.
              </li>
            </ul>

            <h2 className="type-h2">Reporting an accessibility barrier</h2>
            <p className="type-body">
              If you encounter a barrier while using this website, please share the page route and
              assistive technology details via our <a href="/contact">Contact page</a>.
            </p>
          </div>
        </div>
      </section>
    ),
  },
  security: {
    title: 'Security posture',
    lead: 'Our public web surface is built with minimal attack surface, strict Content Security Policy enforcement, and clear boundaries between public and internal work.',
    body: (
      <section
        className="legal-section editorial-section--tight"
        data-surface="light"
        data-header-surface="light"
        aria-labelledby="security-controls-heading"
      >
        <div className="inkaa-container editorial-grid">
          <div className="col-offset-reading editorial-prose legal-prose">
            <h2 id="security-controls-heading" className="type-h2">
              Web architecture safeguards
            </h2>
            <ul className="security-list">
              <li className="type-body">
                <strong>Strict Content Security Policy:</strong> Scripts and stylesheets are
                restricted to <code>'self'</code> without <code>'unsafe-inline'</code> or{' '}
                <code>'unsafe-eval'</code>, backed by <code>object-src 'none'</code> and{' '}
                <code>X-Frame-Options: DENY</code>.
              </li>
              <li className="type-body">
                <strong>Zero production source maps:</strong> Compiled assets omit source maps,
                internal build metadata, and unnecessary ancillary image chunks.
              </li>
              <li className="type-body">
                <strong>Self-hosted assets:</strong> All typography, brand marks, and preview
                graphics are served from the primary origin with no third-party tracking scripts.
              </li>
            </ul>

            <h2 className="type-h2">Responsible disclosure</h2>
            <p className="type-body">
              If you observe a security vulnerability or misconfiguration on an INKAA public web
              property, please report your findings responsibly through our{' '}
              <a href="/contact">Contact page</a> under the General Enquiry category before public
              disclosure. Do not test against systems or data outside publicly served pages.
            </p>
          </div>
        </div>
      </section>
    ),
  },
};
