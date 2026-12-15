import { sceneFor } from './components/Chapter';
import { renderToStaticMarkup } from 'react-dom/server';
import { SeoHead } from './components/seo/SeoHead';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { getSiteOrigin, OG_IMAGE_META, type OgCardKey } from './lib/site';
import { webPageSchema, organizationSchema, websiteSchema, breadcrumbSchema } from './lib/schema';
import { ReliefSurface } from './components/Simulation';
import { Companion } from './components/Companion';
import { pages } from './pages/catalog';

export const renderRelief = () => renderToStaticMarkup(<ReliefSurface />);
export const origin = getSiteOrigin();
export const paths = Object.keys(pages);
interface Assets {
  styles: string[];
  scripts: { main: string; contact: string };
}
export function render(path: string, assets: Assets) {
  const { title, lead, body, category = 'default', name } = pages[path];
  const preview = path.split('/')[2] as OgCardKey;
  const ogKey =
    (category === 'technology' || category === 'applications') &&
    Object.hasOwn(OG_IMAGE_META, preview)
      ? preview
      : category;
  const scene = path === '/' ? undefined : sceneFor(path);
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
          webPageSchema({ title, description: lead, pathname: path, type, ogKey }),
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
            ogKey={ogKey}
            schemas={schemas}
          />
          {assets.styles.map((href) => (
            <link key={href} rel="stylesheet" href={href} />
          ))}
        </head>
        <body
          data-act={scene?.act}
          data-composition={
            scene &&
            ([
              'compass',
              'fan',
              'burrow',
              'rewind',
              'bow',
              'idea',
              'bridge',
              'test',
              'beacon',
            ].includes(scene.act)
              ? 'poster'
              : ['bank', 'orbit', 'robot', 'bloom', 'shell', 'turn', 'sign'].includes(scene.act)
                ? 'reverse'
                : undefined)
          }
          data-face={scene?.face}
          id="top"
          className={path === '/' ? 'home' : 'inner'}
        >
          {path === '/' && (
            <div className="home-intro" aria-hidden="true">
              <img src="/brand/inkaa-icon-ivory.svg" alt="" width="80" height="80" />
            </div>
          )}
          <a className="skip-link" href="#main-content">
            Skip to main content
          </a>
          <Header currentPath={path} initialSurface="dark" />
          <main id="main-content" tabIndex={-1}>
            {body}
            {path !== '/' && <Companion />}
          </main>
          <Footer />
          <script type="module" src={assets.scripts.main} />
          {path === '/contact' && <script type="module" src={assets.scripts.contact} />}
        </body>
      </html>
    )
  );
}
