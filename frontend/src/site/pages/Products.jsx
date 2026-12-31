import React, { useState } from 'react';
import Icon from '../components/Icon';
import { Button, PageHero, ProductArt, Rays, Tabs } from '../components/common';
import { useCatalog } from '../lib/data';
import { useUi } from '../lib/ui';
import { Reveal } from '../lib/motion';
import { catalog, emptyDetail } from '../data/catalog';

// An odd number of products would leave a gap in the two-column grid, so the first card takes a full row.
export const featureClass = (index, total) => (index === 0 && total % 2 ? 'pfeature' : '');

export function ProductCard({ product }) {
  const { open, compare, toggleCompare } = useUi();
  const detail = catalog[product.id] || emptyDetail;
  const picked = compare.includes(product.id);
  return (
    <article className="pcard" data-tilt="" data-spot="">
      <a href={`#/product/${product.id}`} className="pcard-media" tabIndex={-1} aria-hidden="true">
        <ProductArt product={product} />
        <span className="temp-tag">{detail.temp}</span>
      </a>
      <div className="pcard-body">
        <h3><a href={`#/product/${product.id}`}>{product.name}</a></h3>
        {detail.headline ? <p className="pcard-head">{detail.headline}</p> : null}
        <p>{product.desc}</p>
        <div className="pcard-actions">
          <Button href={`#/product/${product.id}`} icon="right">Details</Button>
          <Button kind="outline" onClick={() => open('quote', { product: product.name })}>Quote</Button>
          <label className={`compare-check ${picked ? 'on' : ''}`}>
            <input type="checkbox" checked={picked} onChange={() => toggleCompare(product.id)} />
            <Icon name="compare" size={18} /><span>Compare</span>
          </label>
        </div>
      </div>
    </article>
  );
}

export default function Products() {
  const { products } = useCatalog();
  const { open } = useUi();
  const [group, setGroup] = useState('all');
  const [q, setQ] = useState('');
  const groups = [...new Set(products.map((p) => p.application).filter(Boolean))];
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const list = products.filter((p) => (group === 'all' || p.application === group)
    && terms.every((t) => `${p.name} ${p.desc} ${p.features.join(' ')} ${(catalog[p.id]?.applications || []).join(' ')}`.toLowerCase().includes(t)));

  return (
    <>
      <PageHero title="Refrigeration and drinking-water equipment" text="Cold storage, water cooling and purification, display and frozen storage. Choose a product to see capacities, temperature ranges and model tables." image="photo-range-banner.webp" crumbs={[['Products']]}>
        <Button kind="light" onClick={() => open('finder')} icon="sliders">Find equipment</Button>
      </PageHero>
      <section className="sec">
        <div className="wrap">
          <div className="filters">
            <Tabs label="Filter by application" items={[['all', 'All products'], ...groups.map((g) => [g, g])]} value={group} onChange={setGroup} />
            <label className="search-box compact"><Icon name="search" size={18} />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" />
            </label>
          </div>
          <p className="result-count" role="status">{list.length} {list.length === 1 ? 'product' : 'products'}</p>
          <div className="pgrid">
            {list.map((p, i) => <Reveal key={p.id} delay={(i % 2) * 90} className={featureClass(i, list.length)}><ProductCard product={p} /></Reveal>)}
            {list.length ? (
              <Reveal className={`finder-tile span-${3 - (list.length % 3)} ${list.length % 2 ? '' : 'wide-md'}`} delay={90}>
                <Rays />
                <h2>Not sure which equipment fits?</h2>
                <p>Answer two questions about what you need and where it will be used.</p>
                <Button kind="light" onClick={() => open('finder')} icon="right">Find equipment</Button>
              </Reveal>
            ) : null}
          </div>
          {!list.length ? (
            <div className="empty-state">
              <h3>No product matches that search</h3>
              <p>Clear the filters, or tell us what you need and we will suggest equipment.</p>
              <Button kind="outline" onClick={() => { setQ(''); setGroup('all'); }}>Clear filters</Button>
              <Button onClick={() => open('quote')}>Describe my requirement</Button>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
