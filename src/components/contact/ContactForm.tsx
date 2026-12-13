import { type SyntheticEvent, useEffect, useId, useRef, useState } from 'react';
import {
  type ContactFieldErrors,
  type ContactFieldName,
  contactFormSchema,
  INQUIRY_CATEGORIES,
  type InquiryCategory,
} from './contactSchema';

export interface ContactFormProps {
  initialEndpoint?: string;
  initialTurnstileKey?: string;
  initialTurnstileSrc?: string;
}

type SubmissionFeedback =
  | { kind: 'idle' }
  | { kind: 'unavailable'; text: string }
  | { kind: 'cooldown'; text: string }
  | { kind: 'success'; text: string }
  | { kind: 'error'; text: string };

const COOLDOWN_MS = 60_000;
const COOLDOWN_STORAGE_KEY = 'inkaa_contact_last_submitted_at';

function readCooldownRemainingSeconds(): number {
  try {
    const raw = window.sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const timestamp = Number.parseInt(raw, 10);
    if (!Number.isFinite(timestamp)) return 0;
    const elapsed = Date.now() - timestamp;
    if (elapsed < 0 || elapsed >= COOLDOWN_MS) return 0;
    return Math.ceil((COOLDOWN_MS - elapsed) / 1000);
  } catch {
    return 0;
  }
}

function recordSubmissionTimestamp(): void {
  try {
    window.sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now()));
  } catch {
    // Graceful fallback when sessionStorage is unavailable
  }
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => string;
      reset?: (widgetId?: string) => void;
    };
  }
}

export function ContactForm({
  initialEndpoint = '',
  initialTurnstileKey = '',
  initialTurnstileSrc = '',
}: ContactFormProps) {
  const endpoint = initialEndpoint.trim();
  const turnstileKey = initialTurnstileKey.trim();
  const turnstileSrc = initialTurnstileSrc.trim();
  const isConfigured = endpoint.length > 0;

  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const baseId = useId();
  const nameId = `${baseId}-name`;
  const orgId = `${baseId}-organisation`;
  const emailId = `${baseId}-email`;
  const messageId = `${baseId}-message`;
  const messageHintId = `${baseId}-message-hint`;
  const websiteId = `${baseId}-website`;
  const categoryErrorId = `${baseId}-category-error`;
  const nameErrorId = `${baseId}-name-error`;
  const orgErrorId = `${baseId}-organisation-error`;
  const emailErrorId = `${baseId}-email-error`;
  const messageErrorId = `${baseId}-message-error`;

  const [category, setCategory] = useState<InquiryCategory>('general');
  const [name, setName] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<SubmissionFeedback>({ kind: 'idle' });
  const [turnstileToken, setTurnstileToken] = useState('');

  const nameRef = useRef<HTMLInputElement>(null);
  const orgRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const categoryRef = useRef<HTMLInputElement>(null);
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!turnstileKey || !turnstileSrc || !turnstileContainerRef.current) {
      return;
    }

    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !turnstileContainerRef.current || !window.turnstile) return;
      if (turnstileWidgetIdRef.current !== null) return;
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: turnstileKey,
        theme: 'light',
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      mountWidget();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${turnstileSrc}"]`
    );
    if (existingScript) {
      existingScript.addEventListener('load', mountWidget, { once: true });
      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', mountWidget);
      };
    }

    const script = document.createElement('script');
    script.src = turnstileSrc;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', mountWidget, { once: true });
    document.head.appendChild(script);

    return () => {
      cancelled = true;
      script.removeEventListener('load', mountWidget);
    };
  }, [turnstileKey, turnstileSrc]);

  const clearFieldError = (field: ContactFieldName) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const focusFirstInvalid = (errors: ContactFieldErrors) => {
    const order: ContactFieldName[] = ['category', 'name', 'organisation', 'email', 'message'];
    for (const key of order) {
      if (!errors[key]) continue;
      if (key === 'category') categoryRef.current?.focus();
      if (key === 'name') nameRef.current?.focus();
      if (key === 'organisation') orgRef.current?.focus();
      if (key === 'email') emailRef.current?.focus();
      if (key === 'message') messageRef.current?.focus();
      break;
    }
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = contactFormSchema.safeParse({
      category,
      name,
      organisation,
      email,
      message,
      website,
    });

    if (!parsed.success) {
      const nextErrors: ContactFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const pathKey = issue.path[0];
        if (
          pathKey === 'category' ||
          pathKey === 'name' ||
          pathKey === 'organisation' ||
          pathKey === 'email' ||
          pathKey === 'message'
        ) {
          if (!nextErrors[pathKey]) {
            nextErrors[pathKey] = issue.message;
          }
        }
      }
      setFieldErrors(nextErrors);
      setFeedback({ kind: 'idle' });
      focusFirstInvalid(nextErrors);
      return;
    }

    setFieldErrors({});

    // Silent honeypot suppression: never transmit automated spam submissions
    if (parsed.data.website.trim().length > 0) {
      setFeedback({ kind: 'idle' });
      return;
    }

    if (!isConfigured) {
      setFeedback({
        kind: 'unavailable',
        text: 'Enquiry endpoint is not configured on this pre-release build — nothing was sent.',
      });
      return;
    }

    if (turnstileKey && !turnstileToken) {
      setFeedback({
        kind: 'error',
        text: 'Please complete the verification check before sending your enquiry.',
      });
      return;
    }

    const remainingSeconds = readCooldownRemainingSeconds();
    if (remainingSeconds > 0) {
      setFeedback({
        kind: 'cooldown',
        text: `Please wait ${remainingSeconds} seconds before sending another enquiry.`,
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback({ kind: 'idle' });

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          category: parsed.data.category,
          name: parsed.data.name,
          organisation: parsed.data.organisation || undefined,
          email: parsed.data.email,
          message: parsed.data.message,
          ...(turnstileToken ? { turnstileToken } : {}),
        }),
      });

      if (!response.ok) {
        setFeedback({
          kind: 'error',
          text: 'Unable to send your enquiry right now. Your inputs have been preserved — please try again shortly.',
        });
        return;
      }

      recordSubmissionTimestamp();
      setName('');
      setOrganisation('');
      setEmail('');
      setMessage('');
      setWebsite('');
      setTurnstileToken('');
      if (turnstileWidgetIdRef.current !== null && window.turnstile?.reset) {
        window.turnstile.reset(turnstileWidgetIdRef.current);
      }
      setFeedback({
        kind: 'success',
        text: 'Your enquiry has been submitted.',
      });
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Unable to reach the enquiry service right now. Your inputs have been preserved — please try again shortly.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="contact-form" method="post" onSubmit={handleSubmit} noValidate>
      <noscript>JavaScript is required to validate this form. Submission is disabled.</noscript>
      {!isConfigured && (
        <div className="contact-banner" role="status" aria-live="polite">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="contact-banner__icon"
          >
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 9V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="10" cy="6.25" r="0.85" fill="currentColor" />
          </svg>
          <div className="contact-banner__body">
            <p className="contact-banner__title">Pre-release enquiry notice</p>
            <p className="contact-banner__text">
              Direct online enquiry submission is not enabled on this pre-release build. No messages
              are transmitted or stored here.
            </p>
          </div>
        </div>
      )}

      <fieldset
        className="contact-fieldset"
        aria-describedby={fieldErrors.category ? categoryErrorId : undefined}
      >
        <legend className="contact-legend">Enquiry category</legend>
        <div className="contact-categories">
          {INQUIRY_CATEGORIES.map((item, idx) => {
            const radioId = `${baseId}-cat-${item.value}`;
            return (
              <label key={item.value} htmlFor={radioId} className="contact-category">
                <input
                  ref={idx === 0 ? categoryRef : undefined}
                  id={radioId}
                  type="radio"
                  name="category"
                  value={item.value}
                  checked={category === item.value}
                  onChange={() => {
                    setCategory(item.value);
                    clearFieldError('category');
                  }}
                  className="contact-category__radio"
                />
                <span className="contact-category__label">{item.label}</span>
                <span className="contact-category__desc">{item.description}</span>
              </label>
            );
          })}
        </div>
        {fieldErrors.category && (
          <p id={categoryErrorId} className="contact-error">
            {fieldErrors.category}
          </p>
        )}
      </fieldset>

      <div className="contact-fields contact-fields--two-col">
        <div className="contact-field">
          <label htmlFor={nameId} className="contact-label">
            <span>Full name</span>
            <span className="contact-label__meta">Required</span>
          </label>
          <input
            ref={nameRef}
            id={nameId}
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            placeholder="Your full name…"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearFieldError('name');
            }}
            aria-invalid={fieldErrors.name ? 'true' : undefined}
            aria-describedby={fieldErrors.name ? nameErrorId : undefined}
            className="contact-input"
          />
          {fieldErrors.name && (
            <p id={nameErrorId} className="contact-error">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="contact-error__icon"
              >
                <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
                <path
                  d="M8 4.75V8.75"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <circle cx="8" cy="11.25" r="0.75" fill="currentColor" />
              </svg>
              <span>{fieldErrors.name}</span>
            </p>
          )}
        </div>

        <div className="contact-field">
          <label htmlFor={orgId} className="contact-label">
            <span>Organisation</span>
            <span className="contact-label__meta">Optional</span>
          </label>
          <input
            ref={orgRef}
            id={orgId}
            name="organisation"
            type="text"
            maxLength={140}
            autoComplete="organization"
            placeholder="Company, institute, or team…"
            value={organisation}
            onChange={(e) => {
              setOrganisation(e.target.value);
              clearFieldError('organisation');
            }}
            aria-invalid={fieldErrors.organisation ? 'true' : undefined}
            aria-describedby={fieldErrors.organisation ? orgErrorId : undefined}
            className="contact-input"
          />
          {fieldErrors.organisation && (
            <p id={orgErrorId} className="contact-error">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="contact-error__icon"
              >
                <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
                <path
                  d="M8 4.75V8.75"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <circle cx="8" cy="11.25" r="0.75" fill="currentColor" />
              </svg>
              <span>{fieldErrors.organisation}</span>
            </p>
          )}
        </div>
      </div>

      <div className="contact-field">
        <label htmlFor={emailId} className="contact-label">
          <span>Email address</span>
          <span className="contact-label__meta">Required</span>
        </label>
        <input
          ref={emailRef}
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          placeholder="Your email address…"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError('email');
          }}
          aria-invalid={fieldErrors.email ? 'true' : undefined}
          aria-describedby={fieldErrors.email ? emailErrorId : undefined}
          className="contact-input"
        />
        {fieldErrors.email && (
          <p id={emailErrorId} className="contact-error">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="contact-error__icon"
            >
              <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M8 4.75V8.75"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="8" cy="11.25" r="0.75" fill="currentColor" />
            </svg>
            <span>{fieldErrors.email}</span>
          </p>
        )}
      </div>

      <div className="contact-field">
        <label htmlFor={messageId} className="contact-label">
          <span>Enquiry details</span>
          <span className="contact-label__meta tabular-nums">{message.trim().length} / 2500</span>
        </label>
        <textarea
          ref={messageRef}
          id={messageId}
          name="message"
          required
          minLength={20}
          maxLength={2500}
          placeholder="Share context on your enquiry (at least 20 characters)…"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            clearFieldError('message');
          }}
          aria-invalid={fieldErrors.message ? 'true' : undefined}
          aria-describedby={
            fieldErrors.message ? `${messageHintId} ${messageErrorId}` : messageHintId
          }
          className="contact-textarea"
        />
        <p id={messageHintId} className="contact-hint">
          Minimum 20 characters. Please avoid sharing confidential or proprietary files here.
        </p>
        {fieldErrors.message && (
          <p id={messageErrorId} className="contact-error">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="contact-error__icon"
            >
              <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M8 4.75V8.75"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="8" cy="11.25" r="0.75" fill="currentColor" />
            </svg>
            <span>{fieldErrors.message}</span>
          </p>
        )}
      </div>

      <div className="honeypot-field" aria-hidden="true">
        <label htmlFor={websiteId}>Website</label>
        <input
          id={websiteId}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {turnstileKey && (
        <div
          ref={turnstileContainerRef}
          className="contact-turnstile"
          role="region"
          aria-label="Bot verification check"
        />
      )}

      {feedback.kind !== 'idle' && (
        <div
          className={
            feedback.kind === 'success'
              ? 'contact-feedback contact-feedback--confirmed'
              : 'contact-feedback'
          }
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          <p className="contact-feedback__text">{feedback.text}</p>
        </div>
      )}

      <div className="contact-actions">
        <button type="submit" disabled={!interactive || isSubmitting} className="contact-submit">
          {isSubmitting ? 'Sending enquiry…' : 'Send enquiry'}
        </button>
        <p className="contact-actions__note">
          {isConfigured
            ? 'Submissions are rate-limited to one message per minute.'
            : 'Online transmission is inactive on this pre-release build.'}
        </p>
      </div>
    </form>
  );
}

export default ContactForm;
