import { Backdrop } from './Chapter';
import { Arrow } from '../components/Art';
import { SITE_CONFIG } from '../lib/site';

const topics = [
  ['Research', 'Discuss a research question or academic collaboration.'],
  ['Partnerships', 'Tell us about your organisation and what you’d like to explore.'],
  ['Media', 'Request an interview, a comment or brand materials.'],
  ['General enquiries', 'Ask about INKAA or share an idea with the team.'],
];

export function MailHeader() {
  return (
    <section
      className="correspondence"
      aria-labelledby="mail-title"
      data-surface="dark"
      data-header-surface="dark"
    >
      <Backdrop path="/contact" />
      <div className="wrap">
        <div>
          <nav aria-label="Breadcrumb" className="label">
            <a href="/">INKAA</a> / Contact
          </nav>
          <h1 id="mail-title">
            Say <em>hello.</em>
          </h1>
          <div className="email-line">
            <a className="direct-email" href={'mailto:' + SITE_CONFIG.email}>
              {SITE_CONFIG.email}
              <Arrow />
            </a>
            <button
              type="button"
              data-copy-email=""
              aria-label="Copy email address"
              title="Copy email address"
              hidden
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <rect x="8" y="8" width="12" height="13" rx="2" />
                <path d="M15 5V3H4v12h1" />
              </svg>
            </button>
            <span role="status" className="copy-status" />
          </div>
        </div>
        <div className="envelope" aria-hidden="true">
          <div className="mail-perch" />
          <svg fill="none" viewBox="0 0 440 215">
            <defs>
              <linearGradient id="flap" x1="0" y1="0" x2=".85" y2="1">
                <stop stopColor="#F4F2EC" />
                <stop offset="1" stopColor="#F4F2EC" stopOpacity=".54" />
              </linearGradient>
              <linearGradient id="paper" x1="0" y1="1" x2=".45" y2="0">
                <stop stopColor="#101D2C" />
                <stop offset="1" stopColor="#F4F2EC" stopOpacity=".77" />
              </linearGradient>
            </defs>
            <g stroke="#101D2C" strokeWidth="2" strokeLinejoin="round">
              <rect x="46" y="8" width="348" height="197" rx="9" fill="#101D2C" />
              <path d="M47 14Q47 9 53 9H386Q393 9 393 16L392 201H48Z" fill="url(#paper)" />
              <path d="M48 201 220 78 392 201Q390 206 383 206H56Q47 205 48 201" fill="url(#flap)" />
              <path
                d="M46 16 206 129Q220 139 234 129L394 16Q394 8 386 8H54Q46 8 46 16"
                fill="url(#flap)"
              />
              <circle fill="#101D2C" cx="220" cy="122" r="27" />
              <path
                fill="#F4F2EC"
                d="M198 122Q217 121 220 101Q222 120 242 122Q222 124 220 143Q217 124 198 122Z"
              />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}

export function MailTopics() {
  return (
    <section className="mail-topics wrap" aria-labelledby="topics-title">
      <div>
        <div className="label">01 / Enquiries</div>
        <h2 id="topics-title">Write to us.</h2>
        <p>
          Choose a subject to open a draft in your email app. Please leave out sensitive or
          confidential details.
        </p>
        <p className="mail-privacy">
          For enquiries and grievances, write to {SITE_CONFIG.email}. See our{' '}
          <a href="/privacy">Privacy Policy</a>.
        </p>
      </div>
      <div id="contact-form-root">
        {topics.map(([label, hint]) => (
          <a
            key={label}
            href={
              'mailto:' + SITE_CONFIG.email + '?subject=' + encodeURIComponent('INKAA — ' + label)
            }
          >
            <span>{label}</span>
            <Arrow />
            <small>{hint}</small>
          </a>
        ))}
      </div>
    </section>
  );
}
