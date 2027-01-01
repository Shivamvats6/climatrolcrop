import React, { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import { Accordion, Button, Head, PageHero, ProductArt, Fit } from '../components/common';
import { ProductCard, featureClass } from './Products';
import NotFound from './NotFound';
import { useCatalog, asset, mediaUrl } from '../lib/data';
import { useUi } from '../lib/ui';
import { Reveal, prefersCalm, useScrollFrame } from '../lib/motion';
import { catalog, emptyDetail, pickModel } from '../data/catalog';
import { company, faqs } from '../data/site';

// In-page navigation that stays under the header and tracks the section in view.
function SubNav({ sections, product }) {
  const { open } = useUi();
  const [active, setActive] = useState(sections[0]?.[0]);
  const bar = useRef(null);
  useScrollFrame(() => {
    let current = sections[0]?.[0];
    for (const [id] of sections) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < 220) current = id;
    }
    setActive(current);
  });
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: prefersCalm() ? 'auto' : 'smooth', block: 'start' });
  return (
    <nav className="subnav" aria-label="On this page" ref={bar}>
      <div className="wrap">
        <div className="subnav-links">
          {sections.map(([id, label]) => <button type="button" key={id} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined} onClick={() => jump(id)}>{label}</button>)}
        </div>
        <Button onClick={() => open('quote', { product: product.name })}>Get a quote</Button>
      </div>
    </nav>
  );
}

function ModelFinder({ detail, product, wanted, onPick: setWanted }) {
  const { open } = useUi();
  const match = pickModel(detail, wanted);
  const { unit, noun, column } = detail.selector;
  return (
    <Reveal className="finder-card" data-spot="">
      <h3>{detail.selector.label}</h3>
      <div className="chips">
        {detail.selector.options.map((o) => <button type="button" key={o} className={wanted === o ? 'on' : ''} aria-pressed={wanted === o} onClick={() => setWanted(o)}>{o} {unit}</button>)}
      </div>
      <div className="finder-answer" aria-live="polite">
        {match ? (
          <>
            <p>Smallest catalogue {noun} that meets {wanted} {unit}</p>
            <b key={match[0]}>{match[0]}</b>
            <span>{match[column]} {unit}</span>
            <Button onClick={() => open('quote', { product: product.name, capacity: `${wanted} ${unit} (model ${match[0]})` })} icon="right">Quote this model</Button>
          </>
        ) : (
          <>
            <p>No catalogue {noun} covers {wanted} {unit}.</p>
            <Button onClick={() => open('quote', { product: product.name, capacity: `${wanted} ${unit}` })} icon="right">Ask for a custom solution</Button>
          </>
        )}
      </div>
    </Reveal>
  );
}

function ModelTable({ table, recommended }) {
  return (
    <div className="model-table">
      <h3>{table.title}</h3>
      <div className="table-scroll">
        <table>
          <thead><tr>{table.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r[0]} className={recommended === r[0] ? 'hit' : ''}>
                <th scope="row">{r[0]}</th>
                {r.slice(1).map((v, i) => <td key={i}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note ? <p className="note">{table.note}</p> : null}
    </div>
  );
}

export default function ProductDetail({ id }) {
  const { products, ready } = useCatalog();
  const { open, compare, toggleCompare, toast } = useUi();
  const product = products.find((p) => p.id === id);
  if (!product) return ready ? <NotFound /> : <div className="loading" role="status">Loading product</div>;
  const detail = catalog[product.id] || emptyDetail;
  const photo = mediaUrl(product.mediaId);
  const related = products.filter((p) => p.id !== id).sort((a, b) => (b.application === product.application) - (a.application === product.application)).slice(0, 3);
  const sections = [['overview', 'Overview'], detail.specs.length && ['specs', 'Specifications'], detail.tables.length && ['models', 'Models'], detail.applications.length && ['uses', 'Applications']].filter(Boolean);

  const share = async () => {
    const data = { title: `${product.name} | ${company.name}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast('Link copied.'); }
    } catch (e) { if (e.name !== 'AbortError') toast('Copy the address from your browser to share this page.'); }
  };

  return (
    <div className="pdetail">
      <PageHero title={product.name} text={product.desc} crumbs={[['Products', '#/products'], [product.name]]} photo={photo} tag={detail.temp} image={photo ? null : <div className="pdetail-stage" data-tilt=""><ProductArt product={product} /><span className="temp-tag">{detail.temp}</span></div>}>
        <Button kind="light" onClick={() => open('quote', { product: product.name })} icon="right">Get a quote</Button>
        <button type="button" className={`icon-btn ${compare.includes(id) ? 'on' : ''}`} aria-pressed={compare.includes(id)} onClick={() => toggleCompare(id)}><Icon name="compare" size={20} /><span>Compare</span></button>
        <button type="button" className="icon-btn" onClick={share}><Icon name="share" size={20} /><span>Share</span></button>
        <button type="button" className="icon-btn" onClick={() => window.print()}><Icon name="download" size={20} /><span>Print sheet</span></button>
      </PageHero>

      <SubNav sections={sections} product={product} />

      <section className="sec" id="overview">
        <div className="wrap overview-grid">
          <div>
            <Head title={detail.headline || product.tag} />
            <p className="lead">{product.tag}</p>
          </div>
          <ul className="feature-list">
            {product.features.map((f, i) => <Reveal as="li" variant="left" delay={i * 60} key={f}><i><Icon name="check" size={16} /></i>{f}</Reveal>)}
          </ul>
        </div>
      </section>

      {detail.scene ? (
        <div className="scene">
          <Fit src={asset(detail.scene)} alt={product.name} min={1.2} max={2.4} />
        </div>
      ) : null}

      {detail.specs.length ? (
        <section className="sec tint" id="specs">
          <div className="wrap">
            <Head title="Specifications" text={detail.specNote} />
            <Reveal as="dl" className="spec-grid">
              {detail.specs.map(([k, v]) => <div key={k} data-spot=""><dt>{k}</dt><dd>{v}</dd></div>)}
            </Reveal>
          </div>
        </section>
      ) : null}

      {detail.tables.length ? <Models detail={detail} product={product} /> : null}

      {detail.applications.length ? (
        <section className="sec" id="uses">
          <div className="wrap">
            <Head title="Where it is used" />
            <ul className="use-list">
              {detail.applications.map((a, i) => <Reveal as="li" variant="zoom" delay={i * 50} key={a}>{a}</Reveal>)}
            </ul>
            {detail.extras ? (
              <div className="extras">
                {detail.extras.map(([title, text]) => <Reveal key={title} className="extra"><h3>{title}</h3><p>{text}</p></Reveal>)}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="sec tint no-print">
        <div className="wrap faq-grid">
          <Head title="Common questions" />
          <Accordion items={faqs.slice(product.id === 'cold-rooms' ? 0 : 1)} />
        </div>
      </section>

      <section className="sec no-print">
        <div className="wrap">
          <Head title="Related equipment"><Button kind="outline" href="#/products" icon="right">All products</Button></Head>
          <div className="pgrid">{related.map((p, i) => <div key={p.id} className={`rv-plain ${featureClass(i, related.length)}`}><ProductCard product={p} /></div>)}</div>
        </div>
      </section>
    </div>
  );
}

// Selected model is highlighted in the first table.
function Models({ detail, product }) {
  const [wanted, setWanted] = useState(() => detail.selector?.options[1] ?? detail.selector?.options[0]);
  const match = detail.selector ? pickModel(detail, wanted) : null;
  return (
    <section className="sec" id="models">
      <div className="wrap">
        <Head title="Models" text="Catalogue figures. Your written quotation confirms the model and its specification." />
        {detail.selector ? <ModelFinder detail={detail} product={product} wanted={wanted} onPick={setWanted} /> : null}
        {detail.tables.map((t, i) => <ModelTable key={t.title} table={t} recommended={i === 0 ? match?.[0] : null} />)}
      </div>
    </section>
  );
}
