import React, { useEffect, useMemo, useRef, useState } from 'react';
import Sheet from './Sheet';
import Icon from './Icon';
import { Button, OpenStatus, ProductArt } from './common';
import { QuoteWizard } from './forms';
import { useInstall } from './MobileChrome';
import { useCatalog } from '../lib/data';
import { useUi } from '../lib/ui';
import { catalog, emptyDetail } from '../data/catalog';
import { company, sectors } from '../data/site';

const apps = [
  ['Home', '#/', 'home'], ['Products', '#/products', 'grid'], ['Industries', '#/industries', 'landmark'], ['Services', '#/services', 'wrench'],
  ['AMC plans', '#/amc', 'calendar'], ['Projects', '#/projects', 'clipboard'], ['Gallery', '#/gallery', 'image'], ['Careers', '#/careers', 'briefcase'],
  ['Journal', '#/blog', 'book'], ['About', '#/about', 'factory'], ['Contact', '#/contact', 'pin'],
];

function MenuSheet({ close }) {
  const { open } = useUi();
  const [canInstall, install] = useInstall();
  const standalone = window.matchMedia('(display-mode: standalone)').matches;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return (
    <>
      <div className="apps">
        {apps.map(([label, href, icon], i) => <a key={href} href={href} onClick={close} style={{ '--d': `${i * 28}ms` }}><i><Icon name={icon} size={24} /></i>{label}</a>)}
        <button type="button" onClick={() => open('finder')} style={{ '--d': `${apps.length * 28}ms` }}><i><Icon name="sliders" size={24} /></i>Find equipment</button>
      </div>
      <div className="quick">
        <a href={company.phoneHref}><Icon name="phone" />Call</a>
        <a href={`mailto:${company.email}`}><Icon name="mail" />Email</a>
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.mapQuery)}`} target="_blank" rel="noopener noreferrer"><Icon name="pin" />Directions</a>
      </div>
      <div className="menu-foot">
        <OpenStatus />
        {canInstall ? <Button kind="ghost-dark" icon="install" onClick={install}>Install app</Button> : null}
        {!canInstall && ios && !standalone ? <small>To install: tap Share, then “Add to Home Screen”.</small> : null}
      </div>
    </>
  );
}

const pages = [['About Climatrol', '#/about', 'Company'], ['Services', '#/services', 'Installation, repair, spares'], ['Annual maintenance contract', '#/amc', 'AMC plans'], ['Projects', '#/projects', 'Installation capabilities'], ['Gallery', '#/gallery', 'Images'], ['Careers', '#/careers', 'Open positions'], ['Contact us', '#/contact', 'Address, phone, email'], ['Industries', '#/industries', 'Sectors we serve']];

function SearchSheet({ close }) {
  const { products, blogs } = useCatalog();
  const [q, setQ] = useState('');
  const [index, setIndex] = useState(0);
  const list = useRef(null);
  const records = useMemo(() => [
    ...products.map((p) => ({ title: p.name, sub: p.tag, href: `#/product/${p.id}`, icon: 'box', text: `${p.desc} ${p.features.join(' ')}` })),
    ...products.flatMap((p) => (catalog[p.id]?.tables || []).flatMap((t) => t.rows.map((r) => ({ title: String(r[0]), sub: `${p.name}: ${t.title}`, href: `#/product/${p.id}`, icon: 'ruler', model: true, text: p.name })))),
    ...pages.map(([title, href, sub]) => ({ title, href, sub, icon: 'external', text: '' })),
    ...blogs.map((b) => ({ title: b.title, sub: 'Journal', href: `#/article/${b.id}`, icon: 'book', text: b.desc })),
  ], [products, blogs]);
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = records.filter((r) => (terms.length ? terms.every((t) => `${r.title} ${r.sub} ${r.text}`.toLowerCase().includes(t)) : !r.model)).slice(0, 12);

  const onKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (index + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % (found.length || 1);
      setIndex(next);
      list.current?.children[next]?.scrollIntoView?.({ block: 'nearest' });
    }
    if (e.key === 'Enter' && found[index]) { window.location.hash = found[index].href.slice(1); close(); }
  };
  return (
    <>
      <label className="search-box"><Icon name="search" />
        <input data-autofocus="" type="search" placeholder="Try “cold room”, “150 L/h” or “CCM4”" aria-label="Search products, models and pages" value={q} onChange={(e) => { setQ(e.target.value); setIndex(0); }} onKeyDown={onKey} />
      </label>
      <div className="search-list" ref={list}>
        {found.map((r, i) => (
          <a key={r.href + r.title + r.sub} href={r.href} onClick={close} className={i === index ? 'on' : ''}>
            <i><Icon name={r.icon} /></i><span><strong>{r.title}</strong><small>{r.sub}</small></span><Icon name="right" size={16} />
          </a>
        ))}
      </div>
      {!found.length ? <p className="empty">Nothing matches “{q}”. Try a product name, or <a href="#/contact" onClick={close}>ask us directly</a>.</p> : null}
    </>
  );
}

const needs = [['drink', 'Drinking water', 'drop', ['water-coolers', 'ro-uv-water-coolers', 'water-dispensers']], ['cold', 'Cold or frozen storage', 'snow', ['cold-rooms', 'deep-freezers']], ['display', 'Product display', 'image', ['visi-coolers']], ['mortuary', 'Mortuary storage', 'health', ['mortuary-systems']]];

function FinderSheet({ close }) {
  const { products } = useCatalog();
  const [need, setNeed] = useState('');
  const [sector, setSector] = useState('');
  const chosen = needs.find((n) => n[0] === need);
  const preferred = sectors.find((s) => s.id === sector)?.products || [];
  const result = products.filter((p) => chosen?.[3].includes(p.id)).sort((a, b) => preferred.includes(b.id) - preferred.includes(a.id));
  return (
    <div className="finder">
      <h3>What do you need to do?</h3>
      <div className="finder-needs">
        {needs.map(([id, label, icon]) => <button type="button" key={id} className={need === id ? 'on' : ''} aria-pressed={need === id} onClick={() => setNeed(id)}><Icon name={icon} size={26} />{label}</button>)}
      </div>
      <h3>Where will it be used?</h3>
      <div className="chips">
        {sectors.map((s) => <button type="button" key={s.id} className={sector === s.id ? 'on' : ''} aria-pressed={sector === s.id} onClick={() => setSector(sector === s.id ? '' : s.id)}>{s.name}</button>)}
      </div>
      <div className="finder-results" aria-live="polite">
        {chosen ? result.map((p) => (
          <a key={p.id} href={`#/product/${p.id}`} onClick={close}>
            <ProductArt product={p} /><span><strong>{p.name}</strong><small>{(catalog[p.id] || emptyDetail).headline}</small></span><Icon name="right" />
          </a>
        )) : <p>Choose what you need to see matching equipment.</p>}
      </div>
    </div>
  );
}

function CompareSheet({ close }) {
  const { products } = useCatalog();
  const { compare, open } = useUi();
  const list = compare.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const rows = [['Temperature', (d) => d.temp], ['Capacity', (d) => d.headline], ['Typical use', (d) => d.applications.slice(0, 3).join(', ')]];
  return (
    <>
      <div className="table-scroll">
        <table className="compare-table">
          <thead><tr><th scope="col"><span className="sr">Attribute</span></th>{list.map((p) => <th key={p.id} scope="col"><ProductArt product={p} />{p.name}</th>)}</tr></thead>
          <tbody>
            {rows.map(([label, get]) => <tr key={label}><th scope="row">{label}</th>{list.map((p) => <td key={p.id}>{get(catalog[p.id] || emptyDetail) || 'On request'}</td>)}</tr>)}
            <tr><th scope="row">Highlights</th>{list.map((p) => <td key={p.id}><ul>{p.features.slice(0, 4).map((f) => <li key={f}>{f}</li>)}</ul></td>)}</tr>
            <tr><th scope="row">Details</th>{list.map((p) => <td key={p.id}><a href={`#/product/${p.id}`} onClick={close}>View product</a></td>)}</tr>
          </tbody>
        </table>
      </div>
      <Button onClick={() => open('quote')} icon="right">Get a quote</Button>
    </>
  );
}

// Opening the quote form from a product page preselects that product.
function quoteDefaults(props, products) {
  if (props.product) return props;
  const id = window.location.hash.match(/^#\/product\/([^?]+)/)?.[1];
  return { ...props, product: products.find((p) => p.id === id)?.name || '' };
}

export default function Overlays() {
  const { sheet, close, open, message, compare, clearCompare } = useUi();
  const { products } = useCatalog();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !window.location.hash.startsWith('#/admin')) { e.preventDefault(); open('search'); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const views = {
    menu: ['Menu', 'menu', () => <MenuSheet close={close} />],
    search: ['Search', 'search', () => <SearchSheet close={close} />],
    finder: ['Find equipment', 'dialog', () => <FinderSheet close={close} />],
    compare: ['Compare products', 'wide', () => <CompareSheet close={close} />],
    quote: ['Request a quotation', 'side', () => <QuoteWizard {...quoteDefaults(sheet.props, products)} />],
  };
  const view = sheet && views[sheet.name];
  return (
    <>
      {view ? <Sheet key={sheet.key} title={view[0]} variant={view[1]} onClose={close}>{view[2]()}</Sheet> : null}
      {compare.length && !sheet ? (
        <div className="tray" role="region" aria-label="Product comparison">
          <span>{compare.map((id) => products.find((p) => p.id === id)?.name).join(', ')}</span>
          <button type="button" className="tray-go" disabled={compare.length < 2} onClick={() => open('compare')}>{compare.length < 2 ? 'Pick one more' : `Compare ${compare.length}`}</button>
          <button type="button" onClick={clearCompare} aria-label="Clear comparison"><Icon name="close" size={16} /></button>
        </div>
      ) : null}
      <div className="toast" role="status" aria-live="polite">{message ? <span>{message}</span> : null}</div>
    </>
  );
}
