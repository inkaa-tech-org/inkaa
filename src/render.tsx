import { renderToStaticMarkup } from 'react-dom/server';
import { SeoHead } from './components/seo/SeoHead';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { getSiteOrigin } from './lib/site';
import { webPageSchema, organizationSchema, websiteSchema, breadcrumbSchema } from './lib/schema';
import { pages } from './pages/catalog';

export const origin = getSiteOrigin();
export const paths = Object.keys(pages);
interface Assets {
  styles: string[];
  scripts: { main: string; contact: string };
}
export function render(path: string, assets: Assets) {
  const { title, lead, body, category = 'default', name } = pages[path];
  const parent = '/' + path.split('/')[1];
  const crumbs = [
    { label: 'Home', href: '/' },
    ...(path !== parent ? [{ label: pages[parent].name, href: parent }] : []),
    { label: name, href: path },
  ];
  const type = path.startsWith('/company')
    ? 'AboutPage'
    : path === '/contact'
      ? 'ContactPage'
      : ['/domains', '/technology', '/applications', '/insights'].includes(path)
        ? 'CollectionPage'
        : 'WebPage';
  const schemas =
    path === '/404'
      ? []
      : [
          webPageSchema({ title, description: lead, pathname: path, type, ogKey: category }),
          ...(path === '/'
            ? [organizationSchema(), websiteSchema()]
            : path === '/company'
              ? [organizationSchema(), breadcrumbSchema(crumbs)]
              : [breadcrumbSchema(crumbs)]),
        ];
  return (
    '<!doctype html>' +
    renderToStaticMarkup(
      <html lang="en">
        <head>
          <SeoHead
            title={title}
            description={lead}
            canonicalPath={path}
            noindex={path === '/404'}
            ogKey={category}
            schemas={schemas}
          />
          {assets.styles.map((href) => (
            <link key={href} rel="stylesheet" href={href} />
          ))}
        </head>
        <body id="top" className={path === '/' ? 'home' : 'inner'}>
          <a className="skip-link" href="#main-content">
            Skip to main content
          </a>
          <Header currentPath={path} initialSurface="dark" />
          <main id="main-content" tabIndex={-1}>
            {body}
          </main>
          <Footer />
          <script type="module" src={assets.scripts.main} />
          {path === '/contact' && <script type="module" src={assets.scripts.contact} />}
        </body>
      </html>
    )
  );
}
