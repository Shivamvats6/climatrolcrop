import React, { useState } from 'react';
import Icon from './Icon';
import { Button, Logo, OpenStatus, Rays } from './common';
import { useCatalog, asset } from '../lib/data';
import { useUi } from '../lib/ui';
import { Reveal, SplitTitle } from '../lib/motion';
import { company, previewNotice, sectors } from '../data/site';

function Column({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`ft-col ${open ? 'is-open' : ''}`}>
      <h3><button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>{title}<Icon name="chevron" size={18} /></button></h3>
      <div className="ft-links"><div>{children}</div></div>
    </div>
  );
}

export default function Footer({ cta = true }) {
  const { products } = useCatalog();
  const { open } = useUi();
  return (
    <footer className="ft">
      {cta ? <section className="ft-cta">
        <Rays className="ft-rays" />
        <div className="wrap">
          <SplitTitle text="Tell us what you need to keep cold." />
          <Reveal className="ft-cta-side" delay={150}>
            <p>Share the product type, required cooling capacity, application and site location. We will recommend equipment and send a quotation.</p>
            <div className="ft-cta-actions">
              <Button kind="light" icon="right" onClick={() => open('quote')}>Request a quote</Button>
              <Button kind="ghost" icon="phone" href={company.phoneHref}>{company.phone}</Button>
            </div>
          </Reveal>
        </div>
      </section> : null}

      <div className="wrap ft-main">
        <div className="ft-brand">
          <Logo light />
          <p>{company.summary}</p>
          <ul className="ft-contact">
            <li><Icon name="pin" /><address>{company.address.join(', ')}</address></li>
            <li><Icon name="phone" /><a href={company.phoneHref}>{company.phone}</a></li>
            <li><Icon name="mail" /><a href={`mailto:${company.email}`}>{company.email}</a></li>
            <li><Icon name="clock" /><span>{company.hoursLabel}<br /><OpenStatus /></span></li>
          </ul>
        </div>
        <Column title="Products">
          {products.map((p) => <a key={p.id} href={`#/product/${p.id}`}>{p.name}</a>)}
        </Column>
        <Column title="Company">
          <a href="#/about">About us</a><a href="#/projects">Projects</a><a href="#/gallery">Gallery</a><a href="#/careers">Careers</a><a href="#/blog">Journal</a><a href="#/contact">Contact</a>
        </Column>
        <Column title="Services">
          <a href="#/services">Site assessment</a><a href="#/services">Installation</a><a href="#/services">Repair and spares</a><a href="#/amc">Annual maintenance</a>
          <button type="button" onClick={() => open('finder')}>Find equipment</button>
        </Column>
        <Column title="Industries">
          {sectors.map((s) => <a key={s.id} href={`#/industry/${s.id}`}>{s.name}</a>)}
        </Column>
      </div>

      <div className="wrap ft-badges">
        <span><Icon name="shield" size={26} /><b>{company.iso}</b>Quality management</span>
        <span><Icon name="factory" size={26} /><b>Made in India</b>In-house engineering</span>
        <span><Icon name="wrench" size={26} /><b>Nationwide</b>Sales and after-sales support</span>
      </div>

      <Reveal className="ft-word" variant="rise" aria-hidden="true">
        <img src={asset('logo-mark.png')} alt="" /><span>Climatrol</span>
      </Reveal>

      <div className="wrap ft-bottom">
        <span>© {new Date().getFullYear()} {company.name}</span>
        {previewNotice ? <span className="ft-preview">{previewNotice}</span> : null}
        <a href="#/admin">Admin login</a>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top <Icon name="up" size={16} /></button>
      </div>
    </footer>
  );
}
