import React from 'react';
import Icon from '../components/Icon';
import { Button, Head, PageHero, Fit } from '../components/common';
import { ProcessStory } from '../components/blocks';
import { ProductCard, featureClass } from './Products';
import NotFound from './NotFound';
import { useCatalog, asset } from '../lib/data';
import { useUi } from '../lib/ui';
import { Reveal } from '../lib/motion';
import { sectors } from '../data/site';

export function Industries() {
  const { products } = useCatalog();
  return (
    <>
      <PageHero title="Cooling for every kind of site" text="A school corridor, a factory floor and a mortuary need very different equipment. Start with your sector." image="photo-visi-retail.webp" crumbs={[['Industries']]} />
      <section className="sec">
        <div className="wrap sector-rows">
          {sectors.map((s) => (
            <article className="sector-row" key={s.id}>
              <Reveal variant="wipe" className="sector-media">
                <Fit src={asset(s.image)} min={1.2} max={1.8} />
              </Reveal>
              <Reveal variant="left" delay={100} className="sector-copy">
                <i><Icon name={s.icon} size={28} /></i>
                <h2>{s.name}</h2>
                <p>{s.text}</p>
                <ul className="chip-links">
                  {s.products.map((id) => products.find((p) => p.id === id)).filter(Boolean).map((p) => <li key={p.id}><a href={`#/product/${p.id}`}>{p.name}</a></li>)}
                </ul>
                <Button kind="outline" href={`#/industry/${s.id}`} icon="right">Equipment for {s.name.toLowerCase()}</Button>
              </Reveal>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function IndustryDetail({ id }) {
  const { products, ready } = useCatalog();
  const { open } = useUi();
  const sector = sectors.find((s) => s.id === id);
  if (!sector) return ready ? <NotFound /> : null;
  const list = sector.products.map((x) => products.find((p) => p.id === x)).filter(Boolean);
  return (
    <>
      <PageHero title={`${sector.name} cooling equipment`} text={sector.text} image={sector.image} crumbs={[['Industries', '#/industries'], [sector.name]]}>
        <Button kind="light" onClick={() => open('quote')} icon="right">Discuss your site</Button>
        <Button kind="ghost" onClick={() => open('finder')} icon="sliders">Find equipment</Button>
      </PageHero>
      <section className="sec">
        <div className="wrap">
          <Head title="Recommended equipment" text="A starting point. Capacity and configuration are confirmed after we understand the load and the site." />
          <div className="pgrid">{list.map((p, i) => <Reveal key={p.id} delay={(i % 2) * 90} className={featureClass(i, list.length)}><ProductCard product={p} /></Reveal>)}</div>
        </div>
      </section>
      <ProcessStory title="From first visit to maintenance" />
      <section className="sec">
        <div className="wrap">
          <Head title="Other sectors" />
          <ul className="chip-links large">{sectors.filter((s) => s.id !== id).map((s) => <li key={s.id}><a href={`#/industry/${s.id}`}><Icon name={s.icon} />{s.name}</a></li>)}</ul>
        </div>
      </section>
    </>
  );
}
