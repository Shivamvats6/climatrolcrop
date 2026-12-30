import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { Button, Logo, OpenStatus, ProductArt } from './common';
import { useCatalog } from '../lib/data';
import { useUi } from '../lib/ui';
import { useScrollFrame } from '../lib/motion';
import { company } from '../data/site';

const items = [
  { id: 'products', label: 'Products', href: '#/products', match: ['/products', '/product'] },
  { id: 'industries', label: 'Industries', href: '#/industries', match: ['/industries', '/industry'] },
  { id: 'services', label: 'Services', href: '#/services', match: ['/services', '/amc'], menu: [['Services', '#/services', 'wrench', 'Assessment, installation, repair and spares'], ['Annual maintenance', '#/amc', 'calendar', 'Plans, inspection scope and response times']] },
  { id: 'company', label: 'Company', href: '#/about', match: ['/about', '/projects', '/gallery', '/careers', '/career'], menu: [['About us', '#/about', 'factory', 'What we make and how we work'], ['Projects', '#/projects', 'clipboard', 'Installation capabilities'], ['Gallery', '#/gallery', 'image', 'Equipment, installation and service'], ['Careers', '#/careers', 'briefcase', 'Open positions and graduate programme']] },
  { id: 'blog', label: 'Journal', href: '#/blog', match: ['/blog', '/article'] },
  { id: 'contact', label: 'Contact', href: '#/contact', match: ['/contact'] },
];

export default function Header({ path }) {
  const { products } = useCatalog();
  const { open } = useUi();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState('');
  const [preview, setPreview] = useState(0);
  const [pill, setPill] = useState(null);
  const lastY = useRef(0);
  const timer = useRef(0);
  const nav = useRef(null);
  const bar = useRef(null);
  const base = '/' + path.split('/')[1];
  const activeId = items.find((i) => i.match.includes(base))?.id;

  useScrollFrame(() => {
    const y = window.scrollY;
    setSolid(y > 24);
    setHidden(y > 420 && y > lastY.current + 4 ? true : y < lastY.current - 4 || y <= 420 ? false : (h) => h);
    lastY.current = y;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    if (bar.current) bar.current.style.transform = `scaleX(${total > 0 ? Math.min(1, y / total) : 0})`;
  });

  const movePill = (el) => setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  const rest = () => movePill(nav.current?.querySelector('[data-active="true"]'));
  useEffect(() => { setMenu(''); setHidden(false); rest(); }, [path]);
  useEffect(() => { document.fonts?.ready.then(rest); window.addEventListener('resize', rest); return () => window.removeEventListener('resize', rest); }, []);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setMenu('');
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const enter = (id) => { clearTimeout(timer.current); setMenu(id); };
  const leave = () => { timer.current = setTimeout(() => { setMenu(''); rest(); }, 160); };
  const current = products[preview] || products[0];
  const dropdown = items.find((i) => i.id === menu)?.menu;

  return (
    <header className={`hd ${solid || menu ? 'is-solid' : ''} ${hidden && !menu ? 'is-hidden' : ''}`} onMouseLeave={leave} onMouseEnter={() => clearTimeout(timer.current)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(''); }}>
      <div className="hd-util">
        <div className="wrap">
          <span><Icon name="shield" size={15} />{company.iso} quality system</span>
          <span><Icon name="factory" size={15} />Manufactured in India</span>
          <OpenStatus />
          <a href={company.phoneHref}><Icon name="phone" size={15} />{company.phone}</a>
          <a href={`mailto:${company.email}`}><Icon name="mail" size={15} />{company.email}</a>
        </div>
      </div>
      <div className="hd-main">
        <div className="wrap">
          <a href="#/" className="hd-logo" aria-label="Climatrol home"><Logo light={!(solid || menu)} /></a>
          <nav className="hd-nav" aria-label="Main" ref={nav} onMouseLeave={rest}>
            <span className="hd-pill" style={pill ? { width: pill.width, transform: `translateX(${pill.left}px)`, opacity: 1 } : undefined} />
            {items.map((item) => {
              const hasMenu = item.menu || item.id === 'products';
              return (
                <a key={item.id} href={item.href} data-active={activeId === item.id} aria-current={activeId === item.id ? 'page' : undefined}
                  aria-haspopup={hasMenu ? 'true' : undefined} aria-expanded={hasMenu ? menu === item.id : undefined}
                  onMouseEnter={(e) => { movePill(e.currentTarget); enter(hasMenu ? item.id : ''); }}
                  onFocus={(e) => { movePill(e.currentTarget); setMenu(hasMenu ? item.id : ''); }}
                  onClick={() => setMenu('')}>
                  {item.label}{hasMenu ? <Icon name="chevron" size={14} /> : null}
                </a>
              );
            })}
          </nav>
          <div className="hd-actions">
            <button type="button" className="hd-search" onClick={() => open('search')} aria-label="Search the website"><Icon name="search" /><kbd>Ctrl K</kbd></button>
            <Button onClick={() => open('quote')} icon="right">Get a quote</Button>
          </div>
        </div>
        <span className="hd-progress" ref={bar} />
      </div>

      <div className={`mega ${menu === 'products' ? 'is-open' : ''}`} inert={menu !== 'products'}>
        <div className="wrap mega-grid">
          <ul className="mega-list">
            {products.map((p, i) => (
              <li key={p.id}>
                <a href={`#/product/${p.id}`} className={preview === i ? 'on' : ''} onMouseEnter={() => setPreview(i)} onFocus={() => setPreview(i)} onClick={() => setMenu('')}>
                  <strong>{p.name}</strong><span>{p.tag}</span><Icon name="right" size={18} />
                </a>
              </li>
            ))}
          </ul>
          {current ? (
            <a className="mega-preview" href={`#/product/${current.id}`} onClick={() => setMenu('')}>
              <ProductArt key={current.id} product={current} />
              <div><h3>{current.name}</h3><p>{current.desc}</p></div>
            </a>
          ) : null}
          <div className="mega-side">
            <h3>Not sure which equipment fits?</h3>
            <p>Answer two questions and get a shortlist.</p>
            <Button kind="light" onClick={() => { setMenu(''); open('finder'); }} icon="sliders">Find equipment</Button>
            <a href="#/products" onClick={() => setMenu('')}>See all products <Icon name="right" size={16} /></a>
          </div>
        </div>
      </div>

      <div className={`drop ${dropdown ? 'is-open' : ''}`} inert={!dropdown}>
        <div className="wrap">
          {(dropdown || []).map(([label, href, icon, text]) => (
            <a key={href} href={href} onClick={() => setMenu('')}>
              <i><Icon name={icon} /></i><span><strong>{label}</strong><small>{text}</small></span>
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
