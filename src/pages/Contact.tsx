import { MailTopics } from '../components/Mail';
import { renderToString } from 'react-dom/server';
import ContactForm from '../components/contact/ContactForm';
import { INQUIRY_CATEGORIES } from '../components/contact/contactSchema';
const contactEndpoint = import.meta.env.PUBLIC_CONTACT_ENDPOINT?.trim() ?? '';
const turnstileKey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';
const turnstileScriptUrl = turnstileKey
  ? 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
  : '';

export function Contact() {
  if (!contactEndpoint) return <MailTopics />;
  return (
    <section
      className="contact-section editorial-section--tight"
      data-surface="light"
      data-header-surface="light"
      aria-labelledby="contact-form-heading"
    >
      <div className="inkaa-container editorial-grid">
        <div className="contact-section__form-col">
          <h2 id="contact-form-heading" className="type-h2 contact-section__heading">
            Send an enquiry
          </h2>
          <div
            id="contact-form-root"
            data-endpoint={contactEndpoint || undefined}
            data-ssr-endpoint={contactEndpoint || undefined}
            data-turnstile-key={turnstileKey || undefined}
            data-turnstile-src={turnstileScriptUrl || undefined}
            dangerouslySetInnerHTML={{
              __html: renderToString(
                <ContactForm
                  initialEndpoint={contactEndpoint}
                  initialTurnstileKey={turnstileKey}
                  initialTurnstileSrc={turnstileScriptUrl}
                />
              ),
            }}
          />
        </div>

        <aside className="contact-section__guide-col" aria-label="Enquiry guidance">
          <h2 className="type-h3 contact-section__guide-heading">What to include</h2>
          <p className="type-small contact-section__guide-intro">
            Include the relevant category in your email subject and a short description of your
            enquiry.
          </p>

          <dl className="contact-guide-list">
            {INQUIRY_CATEGORIES.map((item) => (
              <div key={item.label} className="contact-guide-list__row">
                <dt className="contact-guide-list__term">{item.label}</dt>
                <dd className="type-small contact-guide-list__desc">{item.description}</dd>
              </div>
            ))}
          </dl>

          <div className="contact-guide-note">
            <h3 className="contact-guide-note__title">What to leave out</h3>
            <p className="type-small contact-guide-note__text">
              Please do not include proprietary specifications, unreleased datasets, or sensitive
              personal records in web enquiry submissions. Read our{' '}
              <a href="/privacy" className="contact-guide-note__link">
                Privacy Policy
              </a>{' '}
              and{' '}
              <a href="/security" className="contact-guide-note__link">
                Website Security
              </a>{' '}
              for details.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
