import React, { useEffect, useRef } from 'react';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import './styles/site.css';
import './styles/pages.css';
import './styles/mobile.css';
import './styles/cards.css';
import Header from './components/Header';
import Footer from './components/Footer';
import Overlays from './components/overlays';
import { TabBar, TopBar } from './components/MobileChrome';
import { CatalogProvider, useCatalog } from './lib/data';
import { UiProvider, useUi } from './lib/ui';
import { isAdminPath, useRoute } from './lib/router';
import { prefersCalm, usePointerEffects } from './lib/motion';
import { company, sectors } from './data/site';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import { Industries, IndustryDetail } from './pages/Industries';
import About from './pages/About';
import Services from './pages/Services';
import Amc from './pages/Amc';
import Projects from './pages/Projects';
import Gallery from './pages/Gallery';
import Careers from './pages/Careers';
import Blog from './pages/Blog';
import Article from './pages/Article';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

const pages = {
  '': [Home, '', 'Commercial Refrigeration', 'Climatrol makes water coolers, cold rooms, deep freezers, mortuary systems, visi coolers and water dispensers for commercial, industrial and institutional use.'],
  products: [Products, 'Products', 'Refrigeration and Water Equipment', 'Water coolers, RO+UV coolers, cold rooms, deep freezers, mortuary systems, visi coolers and water dispensers.'],
  industries: [Industries, 'Industries', 'Industries We Serve', 'Cooling equipment for government, manufacturing, healthcare, education, defence and hospitality.'],
  about: [About, 'About', 'About Us', 'Climatrol engineers and manufactures commercial refrigeration equipment in India.'],
  services: [Services, 'Services', 'Services', 'Site assessment, installation, repair, spare parts, modernisation and maintenance.'],
  amc: [Amc, 'AMC plans', 'Annual Maintenance Contract', 'Compare annual maintenance plans for cold rooms, freezers, water coolers and more.'],
  projects: [Projects, 'Projects', 'Projects and Installations', 'Cold rooms, institutional drinking water and healthcare refrigeration installations.'],
  gallery: [Gallery, 'Gallery', 'Gallery', 'Equipment, installation and service images from Climatrol.'],
  careers: [Careers, 'Careers', 'Careers', 'Engineering, service, sales and production roles in commercial refrigeration.'],
  blog: [Blog, 'Journal', 'Refrigeration Journal', 'Advice on cold-room sizing, maintenance and energy-efficient refrigeration.'],
  contact: [Contact, 'Contact', 'Contact Us', `Call ${company.phone} or send your requirement for a quotation.`],
};

function resolve(path, catalog) {
  const [, section = '', id] = path.split('/');
  if (section === 'product' && id) {
    const p = catalog.products.find((x) => x.id === id);
    return { Page: ProductDetail, id, title: p?.name || 'Product', head: p?.name || 'Product', description: p?.desc };
  }
  if (section === 'article' && id) {
    const b = catalog.blogs.find((x) => x.id === id);
    return { Page: Article, id, title: 'Journal', head: b?.title || 'Journal', description: b?.desc };
  }
  if (section === 'industry' && id) {
    const s = sectors.find((x) => x.id === id);
    return { Page: IndustryDetail, id, title: s?.name || 'Industry', head: s ? `${s.name} Cooling Equipment` : 'Industry', description: s?.text };
  }
  // Older links used these addresses.
  if (section === 'career') return { Page: Careers, title: 'Careers', head: 'Careers', description: pages.careers[3] };
  const entry = !id && pages[section];
  if (!entry) return { Page: NotFound, title: 'Not found', head: 'Page not found' };
  return { Page: entry[0], title: entry[1], head: entry[2], description: entry[3] };
}

function setMeta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', value);
}

function Shell({ path }) {
  const catalog = useCatalog();
  const { close } = useUi();
  const root = useRef(null);
  usePointerEffects(root);
  const { Page, id, title, head, description } = resolve(path, catalog);
  const section = path.split('/')[1] || '';

  useEffect(() => { close(); }, [path, close]);
  useEffect(() => {
    // Titles and descriptions saved in the admin workspace take priority.
    const saved = catalog.seo?.[path] || {};
    const pageTitle = saved.title || (path === '/' ? `${company.name} | ${head}` : `${head} | ${company.name}`);
    const text = saved.description || description || company.summary;
    document.title = pageTitle;
    setMeta('name', 'description', text);
    setMeta('property', 'og:title', pageTitle);
    setMeta('property', 'og:description', text);
  }, [path, head, description, catalog.seo]);

  const skip = (e) => {
    e.preventDefault();
    const main = document.getElementById('content');
    main.focus({ preventScroll: true });
    main.scrollIntoView({ behavior: prefersCalm() ? 'auto' : 'smooth' });
  };

  return (
    <div className={`cx route-${section || 'home'}`} ref={root}>
      <a className="skip" href="#content" onClick={skip}>Skip to content</a>
      <Header path={path} />
      <TopBar path={path} title={title} />
      <main id="content" tabIndex={-1} key={path}><Page id={id} /></main>
      <Footer cta={!['', 'contact', 'amc', 'services'].includes(section)} />
      <TabBar path={path} />
      <Overlays />
    </div>
  );
}

export default function SiteApp() {
  const path = useRoute();
  // Admin screens are drawn by the workspace code, outside this tree.
  if (isAdminPath(path)) return null;
  return (
    <CatalogProvider>
      <UiProvider>
        <Shell path={path} />
      </UiProvider>
    </CatalogProvider>
  );
}
