import { createElement } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import ContactForm from '../components/contact/ContactForm';

function mountContactForm(): void {
  const rootEl = document.getElementById('contact-form-root');
  if (!rootEl) return;

  const endpoint = rootEl.dataset.endpoint?.trim() ?? '';
  const ssrEndpoint = rootEl.dataset.ssrEndpoint?.trim() ?? '';
  const turnstileKey = rootEl.dataset.turnstileKey?.trim() ?? '';
  const turnstileSrc = rootEl.dataset.turnstileSrc?.trim() ?? '';

  const element = createElement(ContactForm, {
    initialEndpoint: endpoint,
    initialTurnstileKey: turnstileKey,
    initialTurnstileSrc: turnstileSrc,
  });

  if (endpoint === ssrEndpoint) {
    hydrateRoot(rootEl, element);
  } else {
    createRoot(rootEl).render(element);
  }
}

mountContactForm();
