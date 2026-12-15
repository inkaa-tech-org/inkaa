import type { ReactNode } from 'react';
import { SITE_CONFIG } from '../lib/site';

const company = SITE_CONFIG.legalName;
const email = SITE_CONFIG.email;
const formEnabled = Boolean(import.meta.env.PUBLIC_CONTACT_ENDPOINT?.trim());
const challengeEnabled = formEnabled && Boolean(import.meta.env.PUBLIC_TURNSTILE_SITE_KEY?.trim());
function Write({ subject }: { subject: string }) {
  return <a href={'mailto:' + email + '?subject=' + encodeURIComponent(subject)}>{email}</a>;
}

type Topic = [id: string, heading: string, content: ReactNode];
function documentPage(title: string, lead: string, topics: Topic[]) {
  return {
    title,
    lead,
    body: (
      <article className="policy">
        <div className="policy-intro">
          <p>{company}</p>
          <p>
            Last updated <time dateTime="2026-12-14">14 December 2026</time>
          </p>
        </div>
        <div className="policy-layout">
          <nav aria-label="On this page" className="policy-menu">
            {topics.map(([id, heading], i) => (
              <a href={'#' + id} key={id}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {heading}
              </a>
            ))}
          </nav>
          <div className="policy-copy">
            {topics.map(([id, heading, content]) => (
              <section key={id} id={id} aria-labelledby={id + '-title'}>
                <h2 id={id + '-title'}>{heading}</h2>
                {content}
              </section>
            ))}
          </div>
        </div>
        <div className="policy-end">
          <a href="#top">Back to top ↑</a>
          <a href="/contact">Contact INKAA ↗</a>
        </div>
      </article>
    ),
  };
}

export const legal = {
  privacy: documentPage(
    'Privacy Policy',
    'You can explore INKAA without an account. Here’s what happens when you browse the site or send us an email.',
    [
      [
        'scope',
        'Browsing the site',
        <>
          <p>
            {company} operates inkaa.tech. You can read our pages and explore the interactive scenes
            without signing up or giving us your name, email address or phone number.
          </p>
          <p>
            We don’t run advertising, analytics trackers or social tracking pixels on this website.
            We don’t sell your personal information or build visitor profiles.
          </p>
        </>,
      ],
      [
        'hosting',
        'Website delivery',
        <>
          <p>
            Netlify hosts this site. When your browser requests a page, Netlify processes technical
            details such as your IP address, the page requested, the time and browser information.
            It may record these details to deliver the site, diagnose errors and protect the service
            against abuse.
          </p>
          <p>
            Our images, typefaces and animation files are served with the site. Playing with tara or
            rotating the terrain model does not send us a record of your movements.
          </p>
        </>,
      ],
      [
        'storage',
        'Cookies and tab storage',
        <>
          <p>
            Our code sets no advertising or analytics cookies. Your browser’s session storage
            remembers whether the home page introduction has played and which reaction tara should
            show on your next tap. These settings stay in your tab.
          </p>
          <p>
            Your browser normally clears this storage when you close the tab. You can also clear it
            yourself or block storage and still use the site.
          </p>
        </>,
      ],
      [
        'email',
        'Contacting us',
        <>
          <p>
            Choosing an email link opens a draft in your email app. You decide whether to send it.
            We cannot read your draft. Copying our email address does not give us access to your
            clipboard contents.
          </p>
          <p>
            If you send a message, we receive your email address, the sender name your email app
            provides, the message and any attachments. We use Gmail to receive and respond to
            enquiries, handle complaints and keep track of follow-up conversations.
          </p>
          <p>
            Please leave out passwords, government ID numbers, payment details, health records and
            confidential technical material. If you are under 18, ask a parent or guardian to
            contact us on your behalf.
          </p>
          {formEnabled && (
            <p>
              If you use the enquiry form, it sends your category, name, email, optional
              organisation and message to our enquiry service. After submission, the browser stores
              a timestamp in this tab to limit repeat submissions for 60 seconds.
              {challengeEnabled &&
                ' Cloudflare Turnstile processes browser and network details to check for automated submissions.'}
            </p>
          )}
        </>,
      ],
      [
        'handling',
        'Sharing and retention',
        <>
          <p>
            People at INKAA who handle your request may need to read it. Our hosting and email
            providers process information to provide their services and may use infrastructure
            outside your country. We may also disclose information when required by law or to
            protect people or the service.
          </p>
          <p>
            How long we keep correspondence depends on the enquiry, any follow-up, and applicable
            legal or recordkeeping obligations. Technical logs and backup copies are subject to the
            relevant provider’s retention arrangements. You can ask about the records connected to
            your enquiry.
          </p>
        </>,
      ],
      [
        'grievances',
        'Privacy requests and grievances',
        <>
          <p>
            For a privacy question or grievance, write to{' '}
            <Write subject="Privacy enquiry or grievance" />. You can ask about information we hold,
            request a correction or deletion, or withdraw consent where applicable.
          </p>
          <p>
            Use the address you originally contacted us from if possible. Include the approximate
            date and subject so we can find the exchange. We may need to confirm your identity
            before responding. Some records may need to be retained by law.
          </p>
          <p>We’ll post any changes to this policy here and update the date above.</p>
        </>,
      ],
    ]
  ),
  terms: documentPage(
    'Terms and Conditions',
    'These terms cover use of inkaa.tech, including our research descriptions, illustrations and interactive experiences.',
    [
      [
        'scope',
        'About this website',
        <p>
          {company} operates this site to share information about our company and research. These
          terms apply when you use the site. If you do not agree, please stop using it. Our{' '}
          <a href="/privacy">Privacy Policy</a> explains how we handle information.
        </p>,
      ],
      [
        'research',
        'Research and illustrations',
        <>
          <p>
            Our work begins on land. The other environments describe longer-term research interests.
            Visuals, scenarios and simulations illustrate ideas. They do not establish product
            availability, performance, certification or deployment.
          </p>
          <p>
            Use this material for general information only. Do not rely on it to operate equipment,
            assess real terrain or make safety-critical decisions. A separate written agreement
            would govern any product, service or partnership.
          </p>
        </>,
      ],
      [
        'ownership',
        'Using our work',
        <>
          <p>
            INKAA and its licensors retain their rights in the site’s text, visual identity,
            illustrations, character designs, animations and software. Third-party materials remain
            subject to their respective licences.
          </p>
          <p>
            You may read and share links to public pages. For permission to reproduce our material
            or use our name, logo or tara in your own work, contact{' '}
            <Write subject="Permission to use INKAA material" />. Nothing here limits uses permitted
            by law.
          </p>
        </>,
      ],
      [
        'conduct',
        'Acceptable use',
        <p>
          Use the site lawfully. Do not interfere with its operation, try to access private systems
          or data, send abusive messages, impersonate another person, or imply that INKAA endorses
          your work without permission.
        </p>,
      ],
      [
        'messages',
        'Enquiries and submissions',
        <p>
          Contacting us does not create a contract, partnership or confidentiality agreement. Only
          share information you’re entitled to send. Contact us first to arrange an appropriate
          channel if a discussion needs confidential material.
        </p>,
      ],
      [
        'availability',
        'Availability and responsibility',
        <>
          <p>
            Pages can change or become unavailable. We aim to keep our information accurate, but it
            may contain errors or become outdated. Please check material points with us before
            relying on them.
          </p>
          <p>
            To the extent permitted by law, we exclude liability for indirect or consequential
            losses arising from use of this site. These terms do not limit rights or liabilities
            that applicable law does not allow us to exclude.
          </p>
        </>,
      ],
      [
        'law',
        'Applicable law and changes',
        <p>
          These terms are governed by Indian law, subject to mandatory rights that apply where you
          live. If we change the terms, we’ll publish the revised version here with an updated date.
          For questions or grievances, email <Write subject="Website terms or grievance" />.
        </p>,
      ],
    ]
  ),
  accessibility: documentPage(
    'Accessibility',
    'How to navigate the site, use interactive features and ask for help if something gets in your way.',
    [
      [
        'access',
        'Our aim',
        <p>
          We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA. We check
          the site with automated tests and keyboard navigation. These checks cannot cover every
          combination of device, browser and assistive technology.
        </p>,
      ],
      [
        'navigation',
        'Moving around',
        <p>
          Use Tab and Shift + Tab to move between controls. The first link skips to the main
          content. Press Enter to follow a link, Enter or Space to activate a button, and Escape to
          close an open menu. On smaller screens the buttons next to section names expand their
          links.
        </p>,
      ],
      [
        'controls',
        'Exploring the scenes',
        <p>
          On the home page, select an environment by name. On <a href="/research">Research</a>, use
          the terrain buttons or focus the model and use the arrow keys. Home resets the view. All
          core reading and contact links are available without interacting with tara or the model.
        </p>,
      ],
      [
        'help',
        'Report a barrier',
        <p>
          Email <Write subject="Accessibility help" /> with the page address, what you were trying
          to do and where you got stuck. If helpful, tell us which browser or assistive technology
          you use, or ask for the information in another format.
        </p>,
      ],
    ]
  ),
  security: documentPage(
    'Website Security',
    'How to report a website issue and protect your information when you contact us.',
    [
      [
        'report',
        'Report a concern',
        <p>
          Send a private email to <Write subject="Website security report" />. Include the affected
          page, when you noticed the issue, and a brief description of the impact. Remove personal
          information, credentials and sensitive technical details.
        </p>,
      ],
      [
        'scope',
        'Respect privacy',
        <p>
          Please stop if you encounter someone else’s data. Do not copy it or include it in your
          report. Avoid interrupting the site or attempting to access restricted information. This
          page does not grant permission to test any system.
        </p>,
      ],
      [
        'contact',
        'Recognise our contact channel',
        <p>
          This website has no login or registration page. We do not ask for passwords, one-time
          codes or payment information. If a message claiming to be from INKAA seems suspicious,
          start a new email to <Write subject="Verify a message" /> instead of replying.
        </p>,
      ],
    ]
  ),
};
