import React from 'react';
import Icon from '../components/Icon';
import { Button, Head, PageHero } from '../components/common';
import { ProcessStory } from '../components/blocks';
import { asset } from '../lib/data';
import { useUi } from '../lib/ui';
import { Parallax, Reveal } from '../lib/motion';

// Capabilities only. Named case studies are added once the client approves them.
const capabilities = [
  { title: 'Cold and freezer rooms', image: 'photo-cold-room-modular-wide.webp', icon: 'snow', text: 'Modular PUF-panel rooms with refrigeration assemblies and controls, installed and commissioned on site.', points: ['Sized from load and temperature', 'Medium and low temperature systems', 'Start-up testing before handover'], href: '#/product/cold-rooms' },
  { title: 'Institutional drinking water', image: 'photo-ro-uv-150-wide.webp', icon: 'drop', text: 'Storage coolers, remote chillers, fountains and purified-water units for high-usage locations.', points: ['Stainless-steel tanks', 'RO+UV options', 'Accessible drinking stations'], href: '#/product/water-coolers' },
  { title: 'Healthcare and mortuary refrigeration', image: 'photo-cold-room-modular-wide.webp', icon: 'health', text: 'Stainless-steel chambers with roller trays, digital monitoring and optional standby refrigeration.', points: ['2, 4, 6 or 8 bodies', 'Temperature alarm', 'Low-temperature option'], href: '#/product/mortuary-systems' },
];

export default function Projects() {
  const { open } = useUi();
  return (
    <>
      <PageHero title="Installations we take on" text="From a single cold room to drinking water across a campus, we engineer, supply, install and maintain." image="photo-cold-room-system.webp" crumbs={[['Projects']]}>
        <Button kind="light" onClick={() => open('quote')} icon="right">Discuss a project</Button>
        <Button kind="ghost" href="#/gallery" icon="image">Open the gallery</Button>
      </PageHero>
      <section className="sec">
        <div className="wrap stack">
          {capabilities.map((c, i) => (
            <article className="stack-card" key={c.title} style={{ '--i': i }}>
              <div className="stack-media"><Parallax amount={24}><img src={asset(c.image)} alt="" loading="lazy" /></Parallax></div>
              <div className="stack-copy">
                <i><Icon name={c.icon} size={30} /></i>
                <h2>{c.title}</h2>
                <p>{c.text}</p>
                <ul>{c.points.map((p) => <li key={p}><Icon name="check" size={16} />{p}</li>)}</ul>
                <Button kind="outline" href={c.href} icon="right">See the equipment</Button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="sec tint">
        <div className="wrap">
          <Reveal className="notice">
            <Icon name="info" size={28} />
            <div>
              <h2>Case studies are being prepared</h2>
              <p>Project details and site photographs will be published here once customers have approved them. To hear about installations similar to yours, contact our team.</p>
            </div>
            <Button href="#/contact" icon="right">Contact us</Button>
          </Reveal>
        </div>
      </section>
      <ProcessStory />
    </>
  );
}
