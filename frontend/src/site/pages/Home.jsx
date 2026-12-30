import React, { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { Button, Cover, Head, ProductArt, Rays } from '../components/common';
import { EnquiryForm } from '../components/forms';
import { ProcessStory, ClientMarquee, Nameplate, SectorPanels, JournalCard } from '../components/blocks';
import { useCatalog, asset } from '../lib/data';
import { useUi } from '../lib/ui';
import { Parallax, Reveal, ScrollText, SplitTitle, prefersCalm, useTween } from '../lib/motion';
import { amcPlans, company, principles, zones } from '../data/site';
import { catalog, emptyDetail } from '../data/catalog';

// Background-free product cut-outs, used only in the hero.
const heroCutouts = ['water-coolers', 'ro-uv-water-coolers', 'cold-rooms', 'deep-freezers', 'mortuary-systems', 'visi-coolers', 'water-dispensers'];

const degrees = (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}`;
const railPosition = (temp) => ((20 - temp) / 55) * 100;

function Hero() {
  const { products } = useCatalog();
  const { open } = useUi();
  const [zone, setZone] = useState(2);
  const [pick, setPick] = useState(0);
  const [auto, setAuto] = useState(() => !prefersCalm());
  const active = zones[zone];
  const shown = active.products.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const product = shown[pick % (shown.length || 1)] || products[0];
  const temperature = Math.round(useTween(active.temp, 700));

  useEffect(() => {
    if (!auto) return undefined;
    const t = setInterval(() => { if (!document.hidden) { setZone((z) => (z + 1) % zones.length); setPick(0); } }, 5200);
    return () => clearInterval(t);
  }, [auto]);
  const choose = (i) => { setAuto(false); setZone(i); setPick(0); };

  return (
    <section className={`hero zone-${active.id}`} style={{ '--glow': active.glow }}>
      <Rays className="hero-rays" />
      <div className="hero-frost" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <SplitTitle as="h1" text="Commercial refrigeration for demanding environments" />
          <p>Climatrol manufactures refrigeration equipment in India for commercial, industrial and institutional applications, from drinking-water cooling to frozen storage, backed by a nationwide service network.</p>
          <div className="hero-actions">
            <Button kind="light" href="#/products" icon="right">Explore products</Button>
            <Button kind="ghost" onClick={() => open('finder')} icon="sliders">Find equipment</Button>
          </div>
        </div>

        <div className="stage" data-tilt="">
          <div className="stage-read" aria-live="off">
            <b>{degrees(temperature)}<sup>°C</sup></b>
            <span>{active.name}</span>
          </div>
          {product ? (
            <div className="hero3d" key={`${active.id}-${product.id}`}>
              <span className="hero3d-floor" aria-hidden="true" />
              {heroCutouts.includes(product.id)
                ? <img className="hero3d-item" src={asset(`hero-${product.id}.webp`)} alt={product.name} />
                : <ProductArt product={product} className="stage-art" />}
            </div>
          ) : null}
          <div className="stage-foot">
            <div className="stage-chips">
              {shown.map((p, i) => <button type="button" key={p.id} className={p.id === product?.id ? 'on' : ''} aria-pressed={p.id === product?.id} onClick={() => { setAuto(false); setPick(i); }}>{p.name}</button>)}
            </div>
            {product ? <a href={`#/product/${product.id}`} className="stage-link">View {product.name}<Icon name="right" size={18} /></a> : null}
          </div>
        </div>
      </div>

      <div className="wrap rail-wrap">
        <div className="rail" role="group" aria-label="Choose a temperature range">
          <div className="rail-track" aria-hidden="true">
            <span className="rail-fill" style={{ width: `${railPosition(active.temp)}%` }} />
            <span className="rail-knob" style={{ left: `${railPosition(active.temp)}%` }} />
          </div>
          <div className="rail-scale" aria-hidden="true"><span>+20 °C</span><span style={{ left: `${railPosition(0)}%` }}>0 °C</span><span>−35 °C</span></div>
          <div className="rail-stops">
            {zones.map((z, i) => (
              <button type="button" key={z.id} className={i === zone ? 'on' : ''} aria-pressed={i === zone} style={{ left: `${railPosition(z.temp)}%` }} onClick={() => choose(i)}>
                <b>{degrees(z.temp)}°</b><span>{z.name}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="rail-note">{active.note}</p>
      </div>
    </section>
  );
}

function Showroom() {
  const { products } = useCatalog();
  const { open } = useUi();
  const [at, setAt] = useState(0);
  const product = products[at] || products[0];
  if (!product) return null;
  const detail = catalog[product.id] || emptyDetail;
  return (
    <section className="sec showroom">
      <div className="wrap">
        <Head title="Equipment for every set point" text="Water cooling, cold and frozen storage, mortuary refrigeration and product display from one manufacturer.">
          <Button kind="outline" href="#/products" icon="right">All products</Button>
        </Head>

        <div className="show-desk">
          <ul className="show-list">
            {products.map((p, i) => (
              <li key={p.id}>
                <a href={`#/product/${p.id}`} className={i === at ? 'on' : ''} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)}>
                  <strong>{p.name}</strong><span>{(catalog[p.id] || emptyDetail).temp}</span><Icon name="right" size={26} />
                </a>
              </li>
            ))}
          </ul>
          <div className="show-view" data-spot="">
            <ProductArt key={product.id} product={product} />
            <div className="show-info" key={`i-${product.id}`}>
              <span className="temp-tag">{detail.temp}</span>
              <h3>{product.name}</h3>
              <p>{product.desc}</p>
              <div className="show-actions">
                <Button href={`#/product/${product.id}`} icon="right">View details</Button>
                <Button kind="outline" onClick={() => open('quote', { product: product.name })}>Get a quote</Button>
              </div>
            </div>
          </div>
        </div>

        <div className="show-swipe">
          {products.map((p) => (
            <a key={p.id} href={`#/product/${p.id}`} className="swipe-card">
              <ProductArt product={p} />
              <span className="temp-tag">{(catalog[p.id] || emptyDetail).temp}</span>
              <h3>{p.name}</h3>
              <p>{p.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Statement() {
  return (
    <section className="sec statement">
      <div className="wrap">
        <ScrollText className="statement-text" text="We build custom refrigeration projects with insulated PUF panels, condensing units and rack systems for the food, pharmaceutical, chemical and cold-chain sectors, with particular attention to hot operating environments." />
        <div className="statement-grid">
          <Reveal variant="wipe" className="statement-media">
            <Parallax amount={36}><img src={asset('photo-exhibition-booth.webp')} alt="Climatrol exhibition booth" loading="lazy" /></Parallax>
          </Reveal>
          <ul className="principles">
            {principles.map((p, i) => (
              <Reveal as="li" variant="left" delay={i * 80} key={p.title}>
                <i><Icon name={p.icon} size={24} /></i>
                <div><h3>{p.title}</h3><p>{p.text}</p></div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function AmcTeaser() {
  const [plan, setPlan] = useState('parts');
  const selected = amcPlans.find((p) => p.id === plan);
  return (
    <section className="sec amc-teaser">
      <div className="wrap amc-split">
        <div>
          <SplitTitle text="Keep it running all year" />
          <Reveal as="p" delay={100}>Regular inspections, operating records and breakdown support, including eligible third-party equipment. Planned servicing catches leaks, airflow restrictions and seal or control issues early.</Reveal>
          <Reveal className="hero-actions" delay={180}>
            <Button href="#/amc" icon="right">Compare AMC plans</Button>
            <Button kind="outline" href="#/services">All services</Button>
          </Reveal>
        </div>
        <Reveal variant="zoom" className="plan-card" data-spot="">
          <div className="tabs" role="group" aria-label="Maintenance plan">
            {amcPlans.slice(0, 2).map((p) => <button type="button" key={p.id} className={plan === p.id ? 'on' : ''} aria-pressed={plan === p.id} onClick={() => setPlan(p.id)}>{p.name}</button>)}
          </div>
          <div className="plan-visits" key={plan}><b>{selected.visits}</b><span>preventive visits<br />every year</span></div>
          <dl key={`d-${plan}`}>{selected.rows.slice(1).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <small>Published plan terms. Final scope is confirmed in your written quote.</small>
        </Reveal>
      </div>
    </section>
  );
}

function Journal() {
  const { blogs } = useCatalog();
  if (!blogs.length) return null;
  return (
    <section className="sec journal">
      <div className="wrap">
        <Head title="Practical refrigeration advice"><Button kind="outline" href="#/blog" icon="right">Read the journal</Button></Head>
        <div className="journal-grid">
          {blogs.slice(0, 3).map((b, i) => <Reveal key={b.id} delay={i * 90}><JournalCard post={b} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}

function QuoteSection() {
  return (
    <section className="sec quote-sec">
      <div className="wrap quote-grid">
        <div className="quote-side">
          <SplitTitle text="Request a customised quotation" />
          <p>Tell us the product type, capacity, application and site location. {company.responseNote}</p>
          <a href={company.phoneHref} className="big-link"><Icon name="phone" />{company.phone}</a>
          <a href={`mailto:${company.email}`} className="big-link"><Icon name="mail" />{company.email}</a>
        </div>
        <Reveal className="form-card"><EnquiryForm /></Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Nameplate />
      <Showroom />
      <Statement />
      <ClientMarquee />
      <ProcessStory />
      <SectorPanels />
      <AmcTeaser />
      <Journal />
      <QuoteSection />
    </>
  );
}
