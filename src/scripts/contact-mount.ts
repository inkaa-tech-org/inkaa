export function mountContact(signal: AbortSignal) {
  const emailButton = document.querySelector<HTMLButtonElement>('[data-copy-email]');
  const link = document.querySelector<HTMLAnchorElement>('.direct-email');
  if (emailButton && link) {
    const notice = document.querySelector<HTMLElement>('.copy-status')!;
    let clear = 0;
    emailButton.hidden = false;
    emailButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(link.href.slice('mailto:'.length));
        notice.textContent = 'Email address copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(link);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        notice.textContent = 'Select and copy the email address';
      }
      window.clearTimeout(clear);
      clear = window.setTimeout(() => (notice.textContent = ''), 3200);
    });
  }
  if (document.getElementById('contact-form-root')?.dataset.endpoint?.trim())
    void import('./contact-render').then(({ mountContactForm }) => {
      if (!signal.aborted) mountContactForm(signal);
    });
}
