import React from 'react';
import Icon from '../components/Icon';
import { Button, Head, PageHero } from '../components/common';
import { ClientMarquee, Nameplate, ProcessStory } from '../components/blocks';
import { asset } from '../lib/data';
import { Parallax, Reveal, ScrollText } from '../lib/motion';
import { company, principles } from '../data/site';

export default function About() {
  return (
    <>
      <PageHero title="Refrigeration engineered and built in India" text="Climatrol Corporation develops commercial refrigeration equipment for a range of Indian businesses, from custom cold storage to water cooling, preservation and retail display." image="photo-range-collage.webp" crumbs={[['About']]}>
        <Button kind="light" href="#/products" icon="right">See what we make</Button>
        <Button kind="ghost" href="#/contact">Talk to us</Button>
      </PageHero>
      <Nameplate />
      <section className="sec statement">
        <div className="wrap">
          <ScrollText className="statement-text" text="We evaluate the actual thermal load, usage patterns and site conditions before selecting equipment. Design, fabrication, panel foaming and testing take place in our own production setup." />
          <div className="story-grid">
            <Reveal variant="left">
              <h3>Custom projects and standard equipment</h3>
              <p>Our engineering and production facilities support custom cold-storage installations as well as standard equipment for water cooling, preservation and retail display. Projects are built with insulated PUF panels, condensing units and rack systems.</p>
              <p>We serve the food, pharmaceutical, chemical and cold-chain sectors, with particular attention to hot operating environments.</p>
            </Reveal>
            <Reveal variant="left" delay={120}>
              <h3>Quality and service</h3>
              <p>We follow {company.iso} quality-management processes, record pre-dispatch tests, manufacture locally and keep a national engineering support network.</p>
              <p>Refrigeration engineers assist from site assessment through commissioning and ongoing maintenance.</p>
            </Reveal>
          </div>
        </div>
      </section>
      <div className="scene">
        <Parallax amount={60}><img src={asset('photo-range-banner.webp')} alt="Climatrol commercial refrigeration range" loading="lazy" /></Parallax>
      </div>
      <section className="sec">
        <div className="wrap">
          <Head title="What we hold ourselves to" />
          <ul className="principle-grid">
            {principles.map((p, i) => (
              <Reveal as="li" delay={i * 90} key={p.title} data-spot="">
                <i><Icon name={p.icon} size={30} /></i>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <ProcessStory />
      <ClientMarquee />
    </>
  );
}
